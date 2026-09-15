const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4002;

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
            service: "project-service",
            status: "healthy",
            database: "connected"
        });
    } catch (error) {
        res.status(500).json({
            service: "project-service",
            status: "unhealthy",
            database: "disconnected"
        });
    }
});

app.get("/projects", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM projects ORDER BY id"
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch projects" });
    }
});

app.get("/projects/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM projects WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch project" });
    }
});

app.post("/projects", async (req, res) => {
    try {
        const { name, description, created_by } = req.body;

        if (!name || !created_by) {
            return res.status(400).json({
                message: "name and created_by are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO projects (name, description, created_by)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [name, description || "", created_by]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Failed to create project" });
    }
});

app.put("/projects/:id", async (req, res) => {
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
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Failed to update project" });
    }
});

app.delete("/projects/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM projects WHERE id = $1 RETURNING *",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.json({
            message: "Project deleted",
            project: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete project" });
    }
});

app.listen(PORT, () => {
    console.log(`Project service running on port ${PORT}`);
});