const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4004;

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
            service: "activity-service",
            status: "healthy",
            database: "connected"
        });
    } catch (error) {
        res.status(500).json({
            service: "activity-service",
            status: "unhealthy",
            database: "disconnected"
        });
    }
});

app.get("/activities", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM activities ORDER BY id"
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch activities"
        });
    }
});

app.get("/activities/project/:projectId", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM activities WHERE project_id = $1 ORDER BY id",
            [req.params.projectId]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch project activities"
        });
    }
});

app.post("/activities", async (req, res) => {
    try {
        const {
            project_id,
            user_id,
            action,
            description
        } = req.body;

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
            [
                project_id,
                user_id,
                action,
                description || ""
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({
            message: "Failed to create activity"
        });
    }
});

app.delete("/activities/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM activities WHERE id = $1 RETURNING *",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Activity not found"
            });
        }

        res.json({
            message: "Activity deleted",
            activity: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete activity"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Activity service running on port ${PORT}`);
});