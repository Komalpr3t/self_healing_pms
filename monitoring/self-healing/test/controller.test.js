const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { PassThrough } = require("node:stream");
const http = require("node:http");
const { createController } = require("../controller");

function invoke(handler, { method = "GET", url = "/", headers = {}, body = null } = {}) {
    return new Promise((resolve, reject) => {
        const payload = body !== null && typeof body !== "string" ? JSON.stringify(body) : body;
        const req = new PassThrough();
        req.method = method;
        req.url = url;
        req.headers = headers;

        const res = new http.ServerResponse(req);
        const chunks = [];
        res.write = (chunk) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            return true;
        };
        const origEnd = res.end.bind(res);
        res.end = (chunk, encoding, cb) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            origEnd(undefined, encoding, cb);
            const text = Buffer.concat(chunks).toString("utf8");
            let json = null;
            try {
                json = JSON.parse(text);
            } catch {
                json = null;
            }
            resolve({ status: res.statusCode, text, json });
        };

        if (payload !== null) req.push(payload);
        req.push(null);
        Promise.resolve(handler(req, res)).catch(reject);
    });
}

describe("self-healing-controller", () => {
    it("remediates firing alerts, respects cooldown, and logs resolved events", async () => {
        let clock = 1_000_000;
        const restarts = [];

        const handler = createController({
            now: () => clock,
            cooldownMs: 60_000,
            restartDeployment: async (deployment, ns) => {
                restarts.push({ deployment, ns });
                return { mode: "test", outcome: "remediated", details: `Restarted ${deployment}` };
            }
        });

        const health = await invoke(handler, { url: "/health" });
        assert.equal(health.status, 200);
        assert.equal(health.json.status, "healthy");

        const firingPayload = {
            status: "firing",
            alerts: [
                {
                    status: "firing",
                    labels: { alertname: "ServiceDown", service: "task-service", severity: "critical" }
                }
            ]
        };

        const first = await invoke(handler, { method: "POST", url: "/webhook", body: firingPayload });
        assert.equal(first.status, 200);
        assert.equal(first.json.results[0].outcome, "remediated");
        assert.equal(restarts.length, 1);

        // Within cooldown window -> throttled
        clock += 10_000;
        const second = await invoke(handler, { method: "POST", url: "/webhook", body: firingPayload });
        assert.equal(second.json.results[0].outcome, "throttled");
        assert.equal(restarts.length, 1);

        // Resolved alert -> cleared
        const resolved = await invoke(handler, {
            method: "POST",
            url: "/webhook",
            body: {
                status: "resolved",
                alerts: [{ status: "resolved", labels: { alertname: "ServiceDown", service: "task-service" } }]
            }
        });
        assert.equal(resolved.json.results[0].outcome, "resolved");

        const eventsRes = await invoke(handler, { url: "/events" });
        assert.equal(eventsRes.json.events.length, 3);

        const metricsRes = await invoke(handler, { url: "/metrics" });
        assert.match(metricsRes.text, /self_healing_alerts_received_total 3/);
    });
});
