const fs = require("fs");
const https = require("https");

const DEFAULT_COOLDOWN_MS = 60_000;
const MAX_EVENTS = 100;

function mapServiceToDeployment(serviceName) {
    const allowed = new Set([
        "auth-service",
        "project-service",
        "task-service",
        "activity-service",
        "notification-service",
        "frontend"
    ]);
    return allowed.has(serviceName) ? serviceName : null;
}

function createKubernetesRestarter({
    tokenPath = "/var/run/secrets/kubernetes.io/serviceaccount/token",
    caPath = "/var/run/secrets/kubernetes.io/serviceaccount/ca.crt",
    namespace = process.env.K8S_NAMESPACE || "self-healing-pms"
} = {}) {
    return async function restartDeployment(deploymentName, targetNamespace = namespace) {
        const host = process.env.KUBERNETES_SERVICE_HOST;
        const port = process.env.KUBERNETES_SERVICE_PORT || "443";

        if (!host || !fs.existsSync(tokenPath)) {
            return {
                mode: "simulation",
                outcome: "remediated",
                details: `Simulated rollout restart for deployment/${deploymentName} in ${targetNamespace} (outside cluster)`
            };
        }

        const token = fs.readFileSync(tokenPath, "utf8").trim();
        const ca = fs.existsSync(caPath) ? fs.readFileSync(caPath) : undefined;
        const patchBody = JSON.stringify({
            spec: {
                template: {
                    metadata: {
                        annotations: {
                            "kubectl.kubernetes.io/restartedAt": new Date().toISOString()
                        }
                    }
                }
            }
        });

        await new Promise((resolve, reject) => {
            const req = https.request(
                {
                    hostname: host,
                    port,
                    path: `/apis/apps/v1/namespaces/${targetNamespace}/deployments/${deploymentName}`,
                    method: "PATCH",
                    ca,
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/strategic-merge-patch+json",
                        "Content-Length": Buffer.byteLength(patchBody)
                    }
                },
                (res) => {
                    let body = "";
                    res.on("data", (chunk) => {
                        body += chunk;
                    });
                    res.on("end", () => {
                        if (res.statusCode >= 200 && res.statusCode < 300) {
                            resolve();
                        } else {
                            reject(new Error(`K8s API ${res.statusCode}: ${body}`));
                        }
                    });
                }
            );
            req.on("error", reject);
            req.write(patchBody);
            req.end();
        });

        return {
            mode: "kubernetes",
            outcome: "remediated",
            details: `Triggered rollout restart on deployment/${deploymentName} in ${targetNamespace}`
        };
    };
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let raw = "";
        req.on("data", (chunk) => {
            raw += chunk;
        });
        req.on("end", () => {
            if (!raw) return resolve({});
            try {
                return resolve(JSON.parse(raw));
            } catch (err) {
                return reject(err);
            }
        });
        req.on("error", reject);
    });
}

function sendJson(res, status, data) {
    res.writeHead(status, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type,Authorization"
    });
    res.end(JSON.stringify(data));
}

function createController({
    restartDeployment = createKubernetesRestarter(),
    fetchImpl = fetch,
    cooldownMs = DEFAULT_COOLDOWN_MS,
    now = () => Date.now()
} = {}) {
    const events = [];
    const lastActionAt = new Map();
    const remediationCounters = new Map();
    let alertsReceived = 0;

    async function notifySystem(message) {
        const baseUrl = process.env.NOTIFICATION_SERVICE_URL;
        const internalKey = process.env.INTERNAL_SERVICE_KEY;
        const userId = Number(process.env.SYSTEM_ALERT_USER_ID || 1);

        if (!baseUrl || !internalKey) return;

        try {
            await fetchImpl(`${baseUrl}/notifications`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-service-key": internalKey
                },
                body: JSON.stringify({
                    user_id: userId,
                    message,
                    type: "system"
                })
            });
        } catch (err) {
            console.error("Failed to dispatch self-healing notification:", err.message);
        }
    }

    async function handleAlert(alert, topLevelStatus = "firing") {
        const alertStatus = alert.status || topLevelStatus;
        const labels = alert.labels || {};
        const alertname = labels.alertname || "UnknownAlert";
        const service = labels.service || labels.job || "unknown";
        const severity = labels.severity || "warning";
        const namespace = labels.namespace || process.env.K8S_NAMESPACE || "self-healing-pms";
        const deployment = mapServiceToDeployment(service);

        const record = {
            id: `${now()}-${events.length + 1}`,
            timestamp: new Date(now()).toISOString(),
            alertname,
            service,
            severity,
            status: alertStatus,
            action: "none",
            outcome: "ignored",
            details: ""
        };

        if (alertStatus === "resolved") {
            record.action = "clear_incident";
            record.outcome = "resolved";
            record.details = `${alertname} for ${service} resolved`;
        } else if (!deployment) {
            record.action = "manual_review";
            record.outcome = "skipped";
            record.details = `No managed deployment mapped for service "${service}"`;
        } else {
            const cooldownKey = `${service}:${alertname}`;
            const previousTs = lastActionAt.get(cooldownKey) || 0;
            if (now() - previousTs < cooldownMs) {
                record.action = "cooldown_skip";
                record.outcome = "throttled";
                record.details = `Skipped remediation within ${Math.round(cooldownMs / 1000)}s cooldown window`;
            } else {
                lastActionAt.set(cooldownKey, now());
                record.action = "rollout_restart";
                try {
                    const result = await restartDeployment(deployment, namespace);
                    record.outcome = result.outcome;
                    record.details = result.details;
                    await notifySystem(`Self-Healing: ${alertname} triggered ${record.action} on ${deployment}`);
                } catch (err) {
                    record.outcome = "failed";
                    record.details = err.message;
                }
            }
        }

        const metricKey = `${service}|${record.action}|${record.outcome}`;
        remediationCounters.set(metricKey, (remediationCounters.get(metricKey) || 0) + 1);

        events.unshift(record);
        if (events.length > MAX_EVENTS) {
            events.length = MAX_EVENTS;
        }
        return record;
    }

    return async function handler(req, res) {
        if (req.method === "OPTIONS") {
            res.writeHead(204, {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type,Authorization"
            });
            return res.end();
        }

        const urlPath = (req.url || "/").split("?")[0];

        if (req.method === "GET" && (urlPath === "/health" || urlPath === "/health/live" || urlPath === "/health/ready")) {
            return sendJson(res, 200, {
                service: "self-healing-controller",
                status: "healthy",
                uptimeSeconds: Math.round(process.uptime()),
                eventsRecorded: events.length
            });
        }

        if (req.method === "GET" && urlPath === "/events") {
            return sendJson(res, 200, { events });
        }

        if (req.method === "GET" && urlPath === "/metrics") {
            const lines = [
                "# HELP self_healing_alerts_received_total Total alerts received via Alertmanager webhook.",
                "# TYPE self_healing_alerts_received_total counter",
                `self_healing_alerts_received_total ${alertsReceived}`,
                "# HELP self_healing_remediations_total Remediation decisions made by controller.",
                "# TYPE self_healing_remediations_total counter"
            ];

            for (const [key, count] of remediationCounters.entries()) {
                const [service, action, outcome] = key.split("|");
                lines.push(
                    `self_healing_remediations_total{service="${service}",action="${action}",outcome="${outcome}"} ${count}`
                );
            }

            res.writeHead(200, {
                "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
                "Access-Control-Allow-Origin": "*"
            });
            return res.end(`${lines.join("\n")}\n`);
        }

        if (req.method === "POST" && urlPath === "/webhook") {
            try {
                const payload = await readJsonBody(req);
                const alertList = Array.isArray(payload.alerts) ? payload.alerts : [];
                alertsReceived += alertList.length;

                const processed = [];
                for (const alert of alertList) {
                    processed.push(await handleAlert(alert, payload.status));
                }

                return sendJson(res, 200, {
                    message: "Webhook processed",
                    processedCount: processed.length,
                    results: processed
                });
            } catch {
                return sendJson(res, 400, { message: "Invalid JSON payload" });
            }
        }

        return sendJson(res, 404, { message: "Not found" });
    };
}

module.exports = {
    createController,
    createKubernetesRestarter,
    mapServiceToDeployment
};
