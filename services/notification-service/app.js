const express = require("express");
const cors = require("cors");

const { createAuthMiddleware } = require("./lib/authMiddleware");
const { registerObservability } = require("./lib/observability");

function createApp(pool) {
    const app = express();
    const requireAuth = createAuthMiddleware({ allowInternalKey: true });

    app.use(cors());
    app.use(express.json());

    registerObservability(app, pool, "notification-service");

    app.get("/notifications", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "SELECT * FROM notifications ORDER BY created_at DESC, id DESC"
            );
            res.json(result.rows);
        } catch {
            res.status(500).json({ message: "Failed to fetch notifications" });
        }
    });

    app.get("/notifications/user/:userId", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC",
                [req.params.userId]
            );
            res.json(result.rows);
        } catch {
            res.status(500).json({ message: "Failed to fetch user notifications" });
        }
    });

    app.post("/notifications", requireAuth, async (req, res) => {
        try {
            const { user_id, message, type } = req.body;

            if (!user_id || !message) {
                return res.status(400).json({
                    message: "user_id and message are required"
                });
            }

            const result = await pool.query(
                `INSERT INTO notifications
                (user_id, message, type)
                VALUES ($1, $2, $3)
                RETURNING *`,
                [user_id, message, type || "info"]
            );

            res.status(201).json(result.rows[0]);
        } catch {
            res.status(500).json({ message: "Failed to create notification" });
        }
    });

    app.put("/notifications/:id/read", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                `UPDATE notifications
                 SET is_read = TRUE
                 WHERE id = $1
                 RETURNING *`,
                [req.params.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "Notification not found" });
            }

            res.json(result.rows[0]);
        } catch {
            res.status(500).json({ message: "Failed to update notification" });
        }
    });

    app.delete("/notifications/:id", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "DELETE FROM notifications WHERE id = $1 RETURNING *",
                [req.params.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "Notification not found" });
            }

            res.json({
                message: "Notification deleted",
                notification: result.rows[0]
            });
        } catch {
            res.status(500).json({ message: "Failed to delete notification" });
        }
    });

    return app;
}

module.exports = { createApp };
