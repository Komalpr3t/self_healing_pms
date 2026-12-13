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
    const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || "http://notification-service:4005";

    app.use(cors());
    app.use(express.json());

    registerObservability(app, pool, "task-service");

    const emitActivity = async (req, payload) => {
        try {
            await fetchImpl(`${ACTIVITY_SERVICE_URL}/activities`, {
                method: "POST",
                headers: buildInternalHeaders(req),
                body: JSON.stringify(payload)
            });
        } catch (activityError) {
            console.error("Failed to create activity:", activityError.message);
        }
    };

    const emitNotification = async (req, payload) => {
        try {
            await fetchImpl(`${NOTIFICATION_SERVICE_URL}/notifications`, {
                method: "POST",
                headers: buildInternalHeaders(req),
                body: JSON.stringify(payload)
            });
        } catch (notificationError) {
            console.error("Failed to create notification:", notificationError.message);
        }
    };

    app.get("/tasks", requireAuth, async (req, res) => {
        try {
            const result = await pool.query("SELECT * FROM tasks ORDER BY id");
            res.json(result.rows);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to fetch tasks" });
        }
    });

    app.get("/tasks/project/:projectId", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "SELECT * FROM tasks WHERE project_id = $1 ORDER BY id",
                [req.params.projectId]
            );
            res.json(result.rows);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to fetch project tasks" });
        }
    });

    app.get("/tasks/:id", requireAuth, async (req, res) => {
        try {
            const result = await pool.query("SELECT * FROM tasks WHERE id = $1", [req.params.id]);
            if (result.rows.length === 0) {
                return res.status(404).json({ message: "Task not found" });
            }
            res.json(result.rows[0]);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to fetch task" });
        }
    });

    app.post("/tasks", requireAuth, async (req, res) => {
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

            await emitActivity(req, {
                project_id: newTask.project_id,
                user_id: req.user?.userId || newTask.assigned_to || 1,
                action: "TASK_CREATED",
                description: `Task "${newTask.title}" was created`
            });

            if (newTask.assigned_to) {
                await emitNotification(req, {
                    user_id: newTask.assigned_to,
                    message: `You have been assigned task "${newTask.title}"`,
                    type: "task"
                });
            }

            res.status(201).json(newTask);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to create task" });
        }
    });

    app.put("/tasks/:id", requireAuth, async (req, res) => {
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
                return res.status(404).json({ message: "Task not found" });
            }

            const updatedTask = result.rows[0];
            const isCompleted = ["completed", "done"].includes(String(updatedTask.status).toLowerCase());

            await emitActivity(req, {
                project_id: updatedTask.project_id,
                user_id: req.user?.userId || updatedTask.assigned_to || 1,
                action: isCompleted ? "TASK_COMPLETED" : "TASK_UPDATED",
                description: `Task "${updatedTask.title}" updated (${updatedTask.status})`
            });

            if (updatedTask.assigned_to) {
                await emitNotification(req, {
                    user_id: updatedTask.assigned_to,
                    message: isCompleted
                        ? `Task "${updatedTask.title}" was marked as completed`
                        : `Task "${updatedTask.title}" was updated (${updatedTask.status})`,
                    type: isCompleted ? "success" : "task"
                });
            }

            res.json(updatedTask);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to update task" });
        }
    });

    app.delete("/tasks/:id", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "DELETE FROM tasks WHERE id = $1 RETURNING *",
                [req.params.id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "Task not found" });
            }

            const deletedTask = result.rows[0];
            await emitActivity(req, {
                project_id: deletedTask.project_id,
                user_id: req.user?.userId || deletedTask.assigned_to || 1,
                action: "TASK_DELETED",
                description: `Task "${deletedTask.title}" was deleted`
            });

            res.json({
                message: "Task deleted",
                task: deletedTask
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to delete task" });
        }
    });

    return app;
}

module.exports = { createApp };
