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

describe("project-service", () => {
    const projects = [];
    const emittedActivities = [];

    const mockPool = {
        totalCount: 1,
        idleCount: 1,
        async query(sql, params = []) {
            if (sql.includes("SELECT 1")) return { rows: [{ ok: 1 }] };
            if (sql.startsWith("SELECT * FROM projects ORDER BY id")) return { rows: projects };
            if (sql.startsWith("SELECT * FROM projects WHERE id")) {
                return { rows: projects.filter((p) => p.id === Number(params[0])) };
            }
            if (sql.startsWith("INSERT INTO projects")) {
                const project = {
                    id: projects.length + 1,
                    name: params[0],
                    description: params[1],
                    created_by: params[2],
                    created_at: new Date().toISOString()
                };
                projects.push(project);
                return { rows: [project] };
            }
            if (sql.startsWith("UPDATE projects")) {
                const p = projects.find((x) => x.id === Number(params[2]));
                if (!p) return { rows: [] };
                p.name = params[0];
                p.description = params[1];
                return { rows: [p] };
            }
            if (sql.startsWith("DELETE FROM projects")) {
                const idx = projects.findIndex((x) => x.id === Number(params[0]));
                if (idx === -1) return { rows: [] };
                const [removed] = projects.splice(idx, 1);
                return { rows: [removed] };
            }
            throw new Error(`Unexpected SQL: ${sql}`);
        }
    };

    const mockFetch = async (url, options) => {
        emittedActivities.push({ url, body: JSON.parse(options.body) });
        return { ok: true, status: 201 };
    };

    const app = createApp(mockPool, { fetchImpl: mockFetch });

    it("rejects unauthenticated requests", async () => {
        const res = await inject(app, { url: "/projects" });
        assert.equal(res.status, 401);
    });

    it("supports full project CRUD and logs activities", async () => {
        const token = signTestJwt({ userId: 7, email: "dev@example.com" });
        const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

        const createRes = await inject(app, {
            method: "POST",
            url: "/projects",
            headers,
            body: { name: "Self-Healing Mesh", description: "K8s rollout" }
        });
        assert.equal(createRes.status, 201);
        assert.equal(createRes.json.created_by, 7);
        assert.equal(emittedActivities[0].body.action, "PROJECT_CREATED");

        const updateRes = await inject(app, {
            method: "PUT",
            url: `/projects/${createRes.json.id}`,
            headers,
            body: { name: "Self-Healing Mesh v2", description: "Updated" }
        });
        assert.equal(updateRes.status, 200);
        assert.equal(emittedActivities[1].body.action, "PROJECT_UPDATED");

        const listRes = await inject(app, { url: "/projects", headers });
        assert.equal(listRes.json.length, 1);
        assert.equal(listRes.json[0].name, "Self-Healing Mesh v2");

        const delRes = await inject(app, {
            method: "DELETE",
            url: `/projects/${createRes.json.id}`,
            headers
        });
        assert.equal(delRes.status, 200);
    });
});
