const express = require("express");
const cors = require("cors");

const { createAuthMiddleware } = require("./lib/authMiddleware");
const { registerObservability } = require("./lib/observability");

function createApp(pool) {
    const app = express();
    const requireAuth = createAuthMiddleware({ allowInternalKey: true });

    app.use(cors());
    app.use(express.json());

    registerObservability(app, pool, "activity-service");

    app.get("/activities", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "SELECT * FROM activities ORDER BY created_at DESC, id DESC"
            );
            res.json(result.rows);
        } catch {
            res.status(500).json({ message: "Failed to fetch activities" });
        }
    });

    app.get("/activities/project/:projectId", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "SELECT * FROM activities WHERE project_id = $1 ORDER BY created_at DESC, id DESC",
                [req.params.projectId]
            );
            res.json(result.rows);
        } catch {
            res.status(500).json({ message: "Failed to fetch project activities" });
        }
    });

    app.post("/activities", requireAuth, async (req, res) => {
        try {
            const { project_id, user_id, action, description } = req.body;

            if (!project_id || !user_id || !action) {
                return res.status(400).json({
                    message: "project_id, user_id and action are required"
                });
            }

            const result = await pool.query(
                `INSERT INTO activities
                (project_id, user_id, action, description)
                VALUES ($1, $2, $3, $4)
                RETURNING *`,
                [project_id, user_id, action, description || ""]
            );

            res.status(201).json(result.rows[0]);
        } catch {
            res.status(500).json({ message: "Failed to create activity" });
        }
    });

    app.delete("/activities/:id", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "DELETE FROM activities WHERE id = $1 RETURNING *",
                [req.params.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "Activity not found" });
            }

            res.json({
                message: "Activity deleted",
                activity: result.rows[0]
            });
        } catch {
            res.status(500).json({ message: "Failed to delete activity" });
        }
    });

    return app;
}

module.exports = { createApp };
