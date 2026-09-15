const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4003;

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

const ACTIVITY_SERVICE_URL = "http://activity-service:4004";
const NOTIFICATION_SERVICE_URL = "http://notification-service:4005";

// Health
app.get("/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.json({
            service: "task-service",
            status: "healthy",
            database: "connected"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            service: "task-service",
            status: "unhealthy",
            database: "disconnected"
        });
    }
});

// Get all tasks
app.get("/tasks", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM tasks ORDER BY id"
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch tasks"
        });
    }
});

// Get tasks for a project
app.get("/tasks/project/:projectId", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM tasks WHERE project_id = $1 ORDER BY id",
            [req.params.projectId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch project tasks"
        });
    }
});

// Get single task
app.get("/tasks/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM tasks WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch task"
        });
    }
});

// Create task
app.post("/tasks", async (req, res) => {
    try {
        const {
            title,
            description,
            project_id,
            assigned_to,
            priority,
            status
        } = req.body;

        if (!title || !project_id) {
            return res.status(400).json({
                message: "title and project_id are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO tasks
            (title, description, project_id, assigned_to, priority, status)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                title,
                description || "",
                project_id,
                assigned_to || null,
                priority || "medium",
                status || "todo"
            ]
        );

        const newTask = result.rows[0];

        // Automatically create activity
        try {
            await fetch(`${ACTIVITY_SERVICE_URL}/activities`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    project_id: newTask.project_id,
                    user_id: newTask.assigned_to || 1,
                    action: "TASK_CREATED",
                    description: `Task "${newTask.title}" was created`
                })
            });
        } catch (activityError) {
            console.error(
                "Failed to create activity:",
                activityError.message
            );
        }

        if (newTask.assigned_to) {
    try {
        await fetch(`${NOTIFICATION_SERVICE_URL}/notifications`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_id: newTask.assigned_to,
                message: `You have been assigned task "${newTask.title}"`,
                type: "task"
            })
        });
    } catch (notificationError) {
        console.error(
            "Failed to create notification:",
            notificationError.message
        );
    }
}

        res.status(201).json(newTask);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create task"
        });
    }
});

// Update task
app.put("/tasks/:id", async (req, res) => {
    try {
        const {
            title,
            description,
            assigned_to,
            priority,
            status
        } = req.body;

        const result = await pool.query(
            `UPDATE tasks
             SET title = $1,
                 description = $2,
                 assigned_to = $3,
                 priority = $4,
                 status = $5,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $6
             RETURNING *`,
            [
                title,
                description || "",
                assigned_to || null,
                priority || "medium",
                status || "todo",
                req.params.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update task"
        });
    }
});

// Delete task
app.delete("/tasks/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM tasks WHERE id = $1 RETURNING *",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted",
            task: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete task"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Task service running on port ${PORT}`);
});