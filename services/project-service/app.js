const express = require("express");
const cors = require("cors");

const { createAuthMiddleware } = require("./lib/authMiddleware");
const { registerObservability } = require("./lib/observability");

function buildInternalHeaders(req) {
    const headers = { "Content-Type": "application/json" };
    if (req.headers.authorization) {
        headers.Authorization = req.headers.authorization;
    }
    if (process.env.INTERNAL_SERVICE_KEY) {
        headers["x-internal-service-key"] = process.env.INTERNAL_SERVICE_KEY;
    }
    return headers;
}

function createApp(pool, { fetchImpl = fetch } = {}) {
    const app = express();
    const requireAuth = createAuthMiddleware();
    const ACTIVITY_SERVICE_URL = process.env.ACTIVITY_SERVICE_URL || "http://activity-service:4004";

    app.use(cors());
    app.use(express.json());

    registerObservability(app, pool, "project-service");

    const recordActivity = async (req, payload) => {
        try {
            await fetchImpl(`${ACTIVITY_SERVICE_URL}/activities`, {
                method: "POST",
                headers: buildInternalHeaders(req),
                body: JSON.stringify(payload)
            });
        } catch (err) {
            console.error("Failed to create project activity:", err.message);
        }
    };

    app.get("/projects", requireAuth, async (req, res) => {
        try {
            const result = await pool.query("SELECT * FROM projects ORDER BY id");
            res.json(result.rows);
        } catch {
            res.status(500).json({ message: "Failed to fetch projects" });
        }
    });

    app.get("/projects/:id", requireAuth, async (req, res) => {
        try {
            const result = await pool.query("SELECT * FROM projects WHERE id = $1", [req.params.id]);

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "Project not found" });
            }

            res.json(result.rows[0]);
        } catch {
            res.status(500).json({ message: "Failed to fetch project" });
        }
    });

    app.post("/projects", requireAuth, async (req, res) => {
        try {
            const { name, description, created_by } = req.body;
            const ownerId = created_by || req.user?.userId;

            if (!name || !ownerId) {
                return res.status(400).json({
                    message: "name and created_by are required"
                });
            }

            const result = await pool.query(
                `INSERT INTO projects (name, description, created_by)
                 VALUES ($1, $2, $3)
                 RETURNING *`,
                [name, description || "", ownerId]
            );

            const project = result.rows[0];
            await recordActivity(req, {
                project_id: project.id,
                user_id: ownerId,
                action: "PROJECT_CREATED",
                description: `Project "${project.name}" was created`
            });

            res.status(201).json(project);
        } catch {
            res.status(500).json({ message: "Failed to create project" });
        }
    });

    app.put("/projects/:id", requireAuth, async (req, res) => {
        try {
            const { name, description } = req.body;

            const result = await pool.query(
                `UPDATE projects
                 SET name = $1, description = $2
                 WHERE id = $3
                 RETURNING *`,
                [name, description || "", req.params.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "Project not found" });
            }

            const project = result.rows[0];
            await recordActivity(req, {
                project_id: project.id,
                user_id: req.user?.userId || project.created_by || 1,
                action: "PROJECT_UPDATED",
                description: `Project "${project.name}" was updated`
            });

            res.json(project);
        } catch {
            res.status(500).json({ message: "Failed to update project" });
        }
    });

    app.delete("/projects/:id", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "DELETE FROM projects WHERE id = $1 RETURNING *",
                [req.params.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "Project not found" });
            }

            res.json({
                message: "Project deleted",
                project: result.rows[0]
            });
        } catch {
            res.status(500).json({ message: "Failed to delete project" });
        }
    });

    return app;
}

module.exports = { createApp };
