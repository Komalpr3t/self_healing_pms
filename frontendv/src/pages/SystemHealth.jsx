import { useCallback, useEffect, useState } from "react";
import { HeartPulse, Server, RefreshCw, CheckCircle2, AlertTriangle, ShieldAlert } from "lucide-react";

const services = [
    {
        name: "Auth Service",
        port: 4001,
        url: `${import.meta.env.VITE_AUTH_SERVICE_URL || "http://localhost:4001"}/health`
    },
    {
        name: "Project Service",
        port: 4002,
        url: `${import.meta.env.VITE_PROJECT_SERVICE_URL || "http://localhost:4002"}/health`
    },
    {
        name: "Task Service",
        port: 4003,
        url: `${import.meta.env.VITE_TASK_SERVICE_URL || "http://localhost:4003"}/health`
    },
    {
        name: "Activity Service",
        port: 4004,
        url: `${import.meta.env.VITE_ACTIVITY_SERVICE_URL || "http://localhost:4004"}/health`
    },
    {
        name: "Notification Service",
        port: 4005,
        url: `${import.meta.env.VITE_NOTIFICATION_SERVICE_URL || "http://localhost:4005"}/health`
    }
];

const HEALING_URL = import.meta.env.VITE_HEALING_SERVICE_URL || "http://localhost:5000";

async function fetchSystemSnapshot() {
    const serviceProbes = Promise.all(
        services.map(async (service) => {
            const start = performance.now();
            try {
                const response = await fetch(service.url);
                const body = await response.json();
                return {
                    ...service,
                    healthy: response.ok && body.status === "healthy",
                    body,
                    responseTime: Math.round(performance.now() - start)
                };
            } catch {
                return {
                    ...service,
                    healthy: false,
                    body: null,
                    responseTime: null
                };
            }
        })
    );

    const healingProbe = fetch(`${HEALING_URL}/events`)
        .then(async (res) => {
            if (!res.ok) return { available: false, events: [] };
            const data = await res.json();
            return { available: true, events: Array.isArray(data.events) ? data.events : [] };
        })
        .catch(() => ({ available: false, events: [] }));

    const [serviceResults, healing] = await Promise.all([serviceProbes, healingProbe]);
    return { serviceResults, healing };
}

function formatUptime(seconds) {
    if (seconds == null) return "—";
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hrs}h ${mins}m`;
}

function SystemHealth() {
    const [results, setResults] = useState([]);
    const [healingState, setHealingState] = useState({ available: false, events: [] });
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [loading, setLoading] = useState(true);

    const handleRefresh = useCallback(async () => {
        setLoading(true);
        const { serviceResults, healing } = await fetchSystemSnapshot();
        setResults(serviceResults);
        setHealingState(healing);
        setLoading(false);
    }, []);

    useEffect(() => {
        let active = true;

        fetchSystemSnapshot().then(({ serviceResults, healing }) => {
            if (!active) return;
            setResults(serviceResults);
            setHealingState(healing);
            setLoading(false);
        });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!autoRefresh) return undefined;
        const timer = setInterval(() => {
            fetchSystemSnapshot().then(({ serviceResults, healing }) => {
                setResults(serviceResults);
                setHealingState(healing);
            });
        }, 10000);
        return () => clearInterval(timer);
    }, [autoRefresh]);

    const healthyCount = results.filter((s) => s.healthy).length;
    const allHealthy = !loading && results.length === services.length && healthyCount === services.length;

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>System Health</h1>
                    <p>Live health checks, runtime metrics, and self-healing remediation events.</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button
                        type="button"
                        className={`btn ${autoRefresh ? "btn-primary" : "btn-secondary"}`}
                        onClick={() => setAutoRefresh((v) => !v)}
                    >
                        {autoRefresh ? "Auto-refresh: ON (10s)" : "Auto-refresh: OFF"}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handleRefresh} disabled={loading}>
                        <RefreshCw size={14} className={loading ? "spin" : ""} />
                        {loading ? "Checking..." : "Refresh"}
                    </button>
                </div>
            </div>

            <div className="card" style={{ padding: 20, marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                        style={{
                            width: 46,
                            height: 46,
                            flexShrink: 0,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: loading ? "var(--primary-soft)" : allHealthy ? "var(--success-soft)" : "var(--warning-soft)",
                            color: loading ? "var(--primary)" : allHealthy ? "var(--success)" : "var(--warning)"
                        }}
                    >
                        <HeartPulse size={23} />
                    </div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: 16 }}>
                            {loading ? "Checking system health..." : allHealthy ? "All services operational" : "Service issue detected"}
                        </h2>
                        <p style={{ margin: "5px 0 0", fontSize: 12, color: "var(--text-muted)" }}>
                            {loading ? "Pinging microservices..." : `${healthyCount} of ${services.length} services healthy`}
                        </p>
                    </div>
                </div>
                <strong style={{ fontSize: 18 }}>{loading ? "—" : `${healthyCount}/${services.length}`}</strong>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3>Microservices</h3>
                    <Server size={17} style={{ color: "var(--text-muted)" }} />
                </div>
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Service</th>
                                <th>Port</th>
                                <th>Status</th>
                                <th>Response</th>
                                <th>Database</th>
                                <th>Uptime</th>
                                <th>Memory</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(results.length ? results : services.map((s) => ({ ...s, healthy: null, body: null, responseTime: null }))).map((s) => (
                                <tr key={s.port}>
                                    <td><strong style={{ fontSize: 12 }}>{s.name}</strong></td>
                                    <td>{s.port}</td>
                                    <td>
                                        {s.healthy === null ? (
                                            <span className="badge badge-neutral">Checking...</span>
                                        ) : (
                                            <span className={s.healthy ? "badge badge-success" : "badge badge-warning"}>
                                                {s.healthy ? <><CheckCircle2 size={12} /> Healthy</> : <><AlertTriangle size={12} /> Unhealthy</>}
                                            </span>
                                        )}
                                    </td>
                                    <td>{s.responseTime == null ? "—" : `${s.responseTime} ms`}</td>
                                    <td>{s.body?.database || "—"}</td>
                                    <td>{formatUptime(s.body?.uptimeSeconds)}</td>
                                    <td>{s.body?.memoryMB != null ? `${s.body.memoryMB} MB` : "—"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card" style={{ marginTop: 20 }}>
                <div className="card-header">
                    <div>
                        <h3>Self-Healing Events</h3>
                        <span style={{ display: "block", marginTop: 4, fontSize: 11, color: "var(--text-muted)" }}>
                            Automated incident detection and remediation actions
                        </span>
                    </div>
                    <span className={healingState.available ? "badge badge-success" : "badge badge-neutral"}>
                        <ShieldAlert size={12} />
                        {healingState.available ? "Controller connected" : "Controller offline"}
                    </span>
                </div>
                <div className="card-body">
                    {!healingState.available ? (
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                            Self-healing controller is not reachable at {HEALING_URL}. Start the monitoring stack (Prometheus, Alertmanager, and Self-Healing Controller) to view live auto-remediation logs.
                        </span>
                    ) : healingState.events.length === 0 ? (
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                            No remediation incidents recorded. All monitored alerts are clear.
                        </span>
                    ) : (
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Alert</th>
                                        <th>Target</th>
                                        <th>Action</th>
                                        <th>Status</th>
                                        <th>Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {healingState.events.slice(0, 10).map((evt) => (
                                        <tr key={evt.id}>
                                            <td><strong style={{ fontSize: 12 }}>{evt.alertname}</strong></td>
                                            <td>{evt.service || "cluster"}</td>
                                            <td>{evt.action}</td>
                                            <td>
                                                <span className={evt.outcome === "remediated" ? "badge badge-success" : "badge badge-warning"}>
                                                    {evt.outcome}
                                                </span>
                                            </td>
                                            <td>{evt.timestamp ? new Date(evt.timestamp).toLocaleString() : "—"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SystemHealth;
