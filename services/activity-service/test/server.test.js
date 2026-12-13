const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { PassThrough } = require("node:stream");
const http = require("node:http");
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

describe("activity-service", () => {
    const activities = [];

    const mockPool = {
        totalCount: 1,
        idleCount: 1,
        async query(sql, params = []) {
            if (sql.includes("SELECT 1")) return { rows: [{ ok: 1 }] };
            if (sql.startsWith("SELECT * FROM activities ORDER BY")) return { rows: activities };
            if (sql.startsWith("SELECT * FROM activities WHERE project_id")) {
                return { rows: activities.filter((a) => a.project_id === Number(params[0])) };
            }
            if (sql.startsWith("INSERT INTO activities")) {
                const activity = {
                    id: activities.length + 1,
                    project_id: Number(params[0]),
                    user_id: Number(params[1]),
                    action: params[2],
                    description: params[3],
                    created_at: new Date().toISOString()
                };
                activities.unshift(activity);
                return { rows: [activity] };
            }
            if (sql.startsWith("DELETE FROM activities")) {
                const idx = activities.findIndex((a) => a.id === Number(params[0]));
                if (idx === -1) return { rows: [] };
                const [removed] = activities.splice(idx, 1);
                return { rows: [removed] };
            }
            throw new Error(`Unexpected SQL: ${sql}`);
        }
    };

    const app = createApp(mockPool);

    before(() => {
        process.env.INTERNAL_SERVICE_KEY = "test-internal-key";
    });

    after(() => {
        delete process.env.INTERNAL_SERVICE_KEY;
    });

    it("enforces auth and allows internal service key", async () => {
        const unauth = await inject(app, { url: "/activities" });
        assert.equal(unauth.status, 401);

        const createRes = await inject(app, {
            method: "POST",
            url: "/activities",
            headers: {
                "Content-Type": "application/json",
                "x-internal-service-key": "test-internal-key"
            },
            body: {
                project_id: 2,
                user_id: 1,
                action: "TASK_CREATED",
                description: "Created test task"
            }
        });
        assert.equal(createRes.status, 201);

        const listRes = await inject(app, {
            url: "/activities/project/2",
            headers: { "x-internal-service-key": "test-internal-key" }
        });
        assert.equal(listRes.status, 200);
        assert.equal(listRes.json.length, 1);
        assert.equal(listRes.json[0].action, "TASK_CREATED");
    });
});
