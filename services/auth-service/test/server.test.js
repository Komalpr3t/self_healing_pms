const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { PassThrough } = require("node:stream");
const http = require("node:http");
const bcrypt = require("bcryptjs");
const { createApp } = require("../app");

function inject(app, { method = "GET", url = "/", headers = {}, body = null } = {}) {
    return new Promise((resolve, reject) => {
        const payload = body !== null && typeof body !== "string" ? JSON.stringify(body) : body;
        const reqHeaders = Object.fromEntries(
            Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
        );
        if (payload !== null && !reqHeaders["content-length"]) {
            reqHeaders["content-length"] = String(Buffer.byteLength(payload));
        }

        const req = new PassThrough();
        req.method = method;
        req.url = url;
        req.headers = reqHeaders;
        req.socket = { remoteAddress: "127.0.0.1" };
        req.connection = req.socket;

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
            res.emit("finish");
            const text = Buffer.concat(chunks).toString("utf8");
            let json = null;
            try {
                json = JSON.parse(text);
            } catch {
                json = null;
            }
            resolve({ status: res.statusCode, headers: res.getHeaders(), text, json });
        };

        if (payload !== null) {
            req.push(payload);
        }
        req.push(null);
        app.handle(req, res, reject);
    });
}

describe("auth-service", () => {
    let dbHealthy = true;
    const users = [];

    const mockPool = {
        totalCount: 1,
        idleCount: 1,
        async query(sql, params = []) {
            if (sql.includes("SELECT 1")) {
                if (!dbHealthy) throw new Error("DB down");
                return { rows: [{ "?column?": 1 }] };
            }
            if (sql.startsWith("SELECT id FROM users WHERE email")) {
                return { rows: users.filter((u) => u.email === params[0]).map((u) => ({ id: u.id })) };
            }
            if (sql.startsWith("INSERT INTO users")) {
                const user = {
                    id: users.length + 1,
                    name: params[0],
                    email: params[1],
                    password: params[2],
                    created_at: new Date().toISOString()
                };
                users.push(user);
                return { rows: [{ id: user.id, name: user.name, email: user.email, created_at: user.created_at }] };
            }
            if (sql.startsWith("SELECT * FROM users WHERE email")) {
                return { rows: users.filter((u) => u.email === params[0]) };
            }
            if (sql.startsWith("SELECT id, name, email, created_at FROM users WHERE id")) {
                return {
                    rows: users
                        .filter((u) => u.id === params[0])
                        .map(({ id, name, email, created_at }) => ({ id, name, email, created_at }))
                };
            }
            if (sql.startsWith("UPDATE users") && sql.includes("SET name")) {
                const u = users.find((x) => x.id === params[1]);
                if (!u) return { rows: [] };
                u.name = params[0];
                return { rows: [{ id: u.id, name: u.name, email: u.email, created_at: u.created_at }] };
            }
            if (sql.startsWith("SELECT id, password FROM users WHERE id")) {
                return {
                    rows: users.filter((u) => u.id === params[0]).map(({ id, password }) => ({ id, password }))
                };
            }
            if (sql.startsWith("UPDATE users SET password")) {
                const u = users.find((x) => x.id === params[1]);
                if (u) u.password = params[0];
                return { rows: [] };
            }
            throw new Error(`Unexpected query: ${sql}`);
        }
    };

    const app = createApp(mockPool);

    it("exposes health, live, ready, and prometheus metrics", async () => {
        const health = await inject(app, { url: "/health" });
        assert.equal(health.status, 200);
        assert.equal(health.json.service, "auth-service");
        assert.equal(health.json.status, "healthy");

        const live = await inject(app, { url: "/health/live" });
        assert.equal(live.status, 200);

        const ready = await inject(app, { url: "/health/ready" });
        assert.equal(ready.status, 200);

        dbHealthy = false;
        const downReady = await inject(app, { url: "/health/ready" });
        assert.equal(downReady.status, 503);
        dbHealthy = true;

        const metrics = await inject(app, { url: "/metrics" });
        assert.equal(metrics.status, 200);
        assert.match(metrics.text, /service_db_up\{service="auth-service"\} 1/);
    });

    it("registers, logs in, updates profile, and changes password", async () => {
        const regRes = await inject(app, {
            method: "POST",
            url: "/register",
            headers: { "Content-Type": "application/json" },
            body: { name: "Ada Lovelace", email: "ada@example.com", password: "secret123" }
        });
        assert.equal(regRes.status, 201);

        const loginRes = await inject(app, {
            method: "POST",
            url: "/login",
            headers: { "Content-Type": "application/json" },
            body: { email: "ada@example.com", password: "secret123" }
        });
        assert.equal(loginRes.status, 200);
        assert.ok(loginRes.json.token);

        const unauthProfile = await inject(app, { url: "/profile" });
        assert.equal(unauthProfile.status, 401);

        const updateRes = await inject(app, {
            method: "PUT",
            url: "/profile",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${loginRes.json.token}`
            },
            body: { name: "Ada Byron" }
        });
        assert.equal(updateRes.status, 200);
        assert.equal(updateRes.json.user.name, "Ada Byron");

        const pwRes = await inject(app, {
            method: "PUT",
            url: "/change-password",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${loginRes.json.token}`
            },
            body: { currentPassword: "secret123", newPassword: "newsecret456" }
        });
        assert.equal(pwRes.status, 200);
        assert.equal(await bcrypt.compare("newsecret456", users[0].password), true);
    });
});
