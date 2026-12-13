const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const { PassThrough } = require("node:stream");
const http = require("node:http");
const { createApp } = require("../app");
const { getJwtSecret } = require("../lib/authMiddleware");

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

function signTestJwt(payload) {
    const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
    const header = b64({ alg: "HS256", typ: "JWT" });
    const body = b64({ ...payload, exp: Math.floor(Date.now() / 1000) + 3600 });
    const sig = crypto
        .createHmac("sha256", getJwtSecret())
        .update(`${header}.${body}`)
        .digest("base64url");
    return `${header}.${body}.${sig}`;
}

describe("task-service", () => {
    const tasks = [];
    const downstreamCalls = [];

    const mockPool = {
        totalCount: 1,
        idleCount: 1,
        async query(sql, params = []) {
            if (sql.includes("SELECT 1")) return { rows: [{ ok: 1 }] };
            if (sql.startsWith("SELECT * FROM tasks ORDER BY id")) return { rows: tasks };
            if (sql.startsWith("SELECT * FROM tasks WHERE project_id")) {
                return { rows: tasks.filter((t) => t.project_id === Number(params[0])) };
            }
            if (sql.startsWith("SELECT * FROM tasks WHERE id")) {
                return { rows: tasks.filter((t) => t.id === Number(params[0])) };
            }
            if (sql.startsWith("INSERT INTO tasks")) {
                const task = {
                    id: tasks.length + 1,
                    title: params[0],
                    description: params[1],
                    project_id: Number(params[2]),
                    assigned_to: params[3],
                    priority: params[4],
                    status: params[5]
                };
                tasks.push(task);
                return { rows: [task] };
            }
            if (sql.startsWith("UPDATE tasks")) {
                const t = tasks.find((x) => x.id === Number(params[5]));
                if (!t) return { rows: [] };
                t.title = params[0];
                t.description = params[1];
                t.assigned_to = params[2];
                t.priority = params[3];
                t.status = params[4];
                return { rows: [t] };
            }
            if (sql.startsWith("DELETE FROM tasks")) {
                const idx = tasks.findIndex((x) => x.id === Number(params[0]));
                if (idx === -1) return { rows: [] };
                const [removed] = tasks.splice(idx, 1);
                return { rows: [removed] };
            }
            throw new Error(`Unexpected SQL: ${sql}`);
        }
    };

    const mockFetch = async (url, options) => {
        downstreamCalls.push({ url, headers: options.headers, body: JSON.parse(options.body) });
        return { ok: true, status: 201 };
    };

    const app = createApp(mockPool, { fetchImpl: mockFetch });

    it("requires auth on task endpoints", async () => {
        const res = await inject(app, { url: "/tasks" });
        assert.equal(res.status, 401);
    });

    it("creates, completes, and deletes tasks while dispatching activities & notifications", async () => {
        const token = signTestJwt({ userId: 3, email: "ops@example.com" });
        const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

        const createRes = await inject(app, {
            method: "POST",
            url: "/tasks",
            headers,
            body: { title: "Configure HPA", project_id: 1, assigned_to: 3, priority: "high" }
        });
        assert.equal(createRes.status, 201);
        assert.equal(downstreamCalls.length, 2);
        assert.equal(downstreamCalls[0].body.action, "TASK_CREATED");
        assert.equal(downstreamCalls[1].body.type, "task");

        const updateRes = await inject(app, {
            method: "PUT",
            url: `/tasks/${createRes.json.id}`,
            headers,
            body: {
                title: "Configure HPA",
                assigned_to: 3,
                priority: "high",
                status: "completed"
            }
        });
        assert.equal(updateRes.status, 200);
        assert.equal(downstreamCalls[2].body.action, "TASK_COMPLETED");
        assert.equal(downstreamCalls[3].body.type, "success");

        const delRes = await inject(app, {
            method: "DELETE",
            url: `/tasks/${createRes.json.id}`,
            headers
        });
        assert.equal(delRes.status, 200);
        assert.equal(downstreamCalls[4].body.action, "TASK_DELETED");
    });
});
