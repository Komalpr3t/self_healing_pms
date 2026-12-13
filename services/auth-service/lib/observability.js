function registerObservability(app, pool, serviceName) {
    const requestCounters = new Map();
    let durationSum = 0;
    let durationCount = 0;

    app.use((req, res, next) => {
        if (req.path === "/metrics") {
            return next();
        }

        const startNs = process.hrtime.bigint();
        res.on("finish", () => {
            const elapsedSec = Number(process.hrtime.bigint() - startNs) / 1e9;
            durationSum += elapsedSec;
            durationCount += 1;

            const routePath = req.route?.path || req.path || "unknown";
            const key = `${req.method}|${routePath}|${res.statusCode}`;
            requestCounters.set(key, (requestCounters.get(key) || 0) + 1);
        });
        return next();
    });

    app.get("/health/live", (req, res) => {
        res.json({
            service: serviceName,
            status: "alive",
            uptimeSeconds: Math.round(process.uptime())
        });
    });

    app.get("/health/ready", async (req, res) => {
        try {
            await pool.query("SELECT 1");
            res.json({
                service: serviceName,
                status: "ready",
                database: "connected"
            });
        } catch {
            res.status(503).json({
                service: serviceName,
                status: "not_ready",
                database: "disconnected"
            });
        }
    });

    app.get("/health", async (req, res) => {
        const memory = process.memoryUsage();
        try {
            await pool.query("SELECT 1");
            res.json({
                service: serviceName,
                status: "healthy",
                database: "connected",
                uptimeSeconds: Math.round(process.uptime()),
                memoryMB: Math.round((memory.rss / 1024 / 1024) * 10) / 10
            });
        } catch {
            res.status(500).json({
                service: serviceName,
                status: "unhealthy",
                database: "disconnected",
                uptimeSeconds: Math.round(process.uptime()),
                memoryMB: Math.round((memory.rss / 1024 / 1024) * 10) / 10
            });
        }
    });

    app.get("/metrics", async (req, res) => {
        let dbUp = 0;
        try {
            await pool.query("SELECT 1");
            dbUp = 1;
        } catch {
            dbUp = 0;
        }

        const memory = process.memoryUsage();
        const lines = [
            "# HELP process_uptime_seconds Process uptime in seconds.",
            "# TYPE process_uptime_seconds gauge",
            `process_uptime_seconds{service="${serviceName}"} ${process.uptime().toFixed(3)}`,
            "# HELP process_resident_memory_bytes Resident set size in bytes.",
            "# TYPE process_resident_memory_bytes gauge",
            `process_resident_memory_bytes{service="${serviceName}"} ${memory.rss}`,
            "# HELP nodejs_heap_used_bytes Node.js heap used in bytes.",
            "# TYPE nodejs_heap_used_bytes gauge",
            `nodejs_heap_used_bytes{service="${serviceName}"} ${memory.heapUsed}`,
            "# HELP service_db_up Database connectivity status (1=up, 0=down).",
            "# TYPE service_db_up gauge",
            `service_db_up{service="${serviceName}"} ${dbUp}`,
            "# HELP db_pool_total_count Total clients in pg pool.",
            "# TYPE db_pool_total_count gauge",
            `db_pool_total_count{service="${serviceName}"} ${pool.totalCount || 0}`,
            "# HELP db_pool_idle_count Idle clients in pg pool.",
            "# TYPE db_pool_idle_count gauge",
            `db_pool_idle_count{service="${serviceName}"} ${pool.idleCount || 0}`,
            "# HELP http_request_duration_seconds Total HTTP request duration and count.",
            "# TYPE http_request_duration_seconds summary",
            `http_request_duration_seconds_sum{service="${serviceName}"} ${durationSum.toFixed(6)}`,
            `http_request_duration_seconds_count{service="${serviceName}"} ${durationCount}`,
            "# HELP http_requests_total Total HTTP requests processed.",
            "# TYPE http_requests_total counter"
        ];

        for (const [key, count] of requestCounters.entries()) {
            const [method, route, status] = key.split("|");
            lines.push(
                `http_requests_total{service="${serviceName}",method="${method}",route="${route}",status="${status}"} ${count}`
            );
        }

        res.set("Content-Type", "text/plain; version=0.0.4; charset=utf-8");
        res.send(`${lines.join("\n")}\n`);
    });
}

module.exports = {
    registerObservability
};
