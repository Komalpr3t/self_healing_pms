const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4005;

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

app.get("/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.json({
            service: "notification-service",
            status: "healthy",
            database: "connected"
        });
    } catch (error) {
        res.status(500).json({
            service: "notification-service",
            status: "unhealthy",
            database: "disconnected"
        });
    }
});

app.get("/notifications", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM notifications ORDER BY id"
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notifications"
        });
    }
});

app.get("/notifications/user/:userId", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM notifications WHERE user_id = $1 ORDER BY id",
            [req.params.userId]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch user notifications"
        });
    }
});

app.post("/notifications", async (req, res) => {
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
            [
                user_id,
                message,
                type || "info"
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({
            message: "Failed to create notification"
        });
    }
});

app.put("/notifications/:id/read", async (req, res) => {
    try {
        const result = await pool.query(
            `UPDATE notifications
             SET is_read = TRUE
             WHERE id = $1
             RETURNING *`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({
            message: "Failed to update notification"
        });
    }
});

app.delete("/notifications/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM notifications WHERE id = $1 RETURNING *",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.json({
            message: "Notification deleted",
            notification: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete notification"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Notification service running on port ${PORT}`);
});