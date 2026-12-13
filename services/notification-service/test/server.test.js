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

describe("notification-service", () => {
    const notifications = [];

    const mockPool = {
        totalCount: 1,
        idleCount: 1,
        async query(sql, params = []) {
            if (sql.includes("SELECT 1")) return { rows: [{ ok: 1 }] };
            if (sql.startsWith("SELECT * FROM notifications ORDER BY")) return { rows: notifications };
            if (sql.startsWith("SELECT * FROM notifications WHERE user_id")) {
                return { rows: notifications.filter((n) => n.user_id === Number(params[0])) };
            }
            if (sql.startsWith("INSERT INTO notifications")) {
                const item = {
                    id: notifications.length + 1,
                    user_id: Number(params[0]),
                    message: params[1],
                    type: params[2],
                    is_read: false,
                    created_at: new Date().toISOString()
                };
                notifications.unshift(item);
                return { rows: [item] };
            }
            if (sql.startsWith("UPDATE notifications")) {
                const item = notifications.find((n) => n.id === Number(params[0]));
                if (!item) return { rows: [] };
                item.is_read = true;
                return { rows: [item] };
            }
            if (sql.startsWith("DELETE FROM notifications")) {
                const idx = notifications.findIndex((n) => n.id === Number(params[0]));
                if (idx === -1) return { rows: [] };
                const [removed] = notifications.splice(idx, 1);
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

    it("enforces auth and supports create, mark-read, and delete", async () => {
        const unauth = await inject(app, { url: "/notifications" });
        assert.equal(unauth.status, 401);

        const headers = {
            "Content-Type": "application/json",
            "x-internal-service-key": "test-internal-key"
        };

        const createRes = await inject(app, {
            method: "POST",
            url: "/notifications",
            headers,
            body: { user_id: 4, message: "Pod restarted automatically", type: "system" }
        });
        assert.equal(createRes.status, 201);
        assert.equal(createRes.json.is_read, false);

        const readRes = await inject(app, {
            method: "PUT",
            url: `/notifications/${createRes.json.id}/read`,
            headers
        });
        assert.equal(readRes.status, 200);
        assert.equal(readRes.json.is_read, true);

        const delRes = await inject(app, {
            method: "DELETE",
            url: `/notifications/${createRes.json.id}`,
            headers
        });
        assert.equal(delRes.status, 200);
    });
});
