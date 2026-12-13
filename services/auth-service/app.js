const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { createAuthMiddleware, getJwtSecret } = require("./lib/authMiddleware");
const { registerObservability } = require("./lib/observability");

function createApp(pool) {
    const app = express();
    const requireAuth = createAuthMiddleware();

    app.use(cors());
    app.use(express.json());

    registerObservability(app, pool, "auth-service");

    app.post("/register", async (req, res) => {
        try {
            const { name, email, password } = req.body;

            if (!name || !email || !password) {
                return res.status(400).json({
                    message: "name, email and password are required"
                });
            }

            const existingUser = await pool.query(
                "SELECT id FROM users WHERE email = $1",
                [email]
            );

            if (existingUser.rows.length > 0) {
                return res.status(409).json({
                    message: "User already exists"
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const result = await pool.query(
                `INSERT INTO users (name, email, password)
                 VALUES ($1, $2, $3)
                 RETURNING id, name, email, created_at`,
                [name, email, hashedPassword]
            );

            res.status(201).json({
                message: "User registered successfully",
                user: result.rows[0]
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Registration failed"
            });
        }
    });

    app.post("/login", async (req, res) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    message: "email and password are required"
                });
            }

            const result = await pool.query(
                "SELECT * FROM users WHERE email = $1",
                [email]
            );

            if (result.rows.length === 0) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const user = result.rows[0];
            const passwordMatch = await bcrypt.compare(password, user.password);

            if (!passwordMatch) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
                {
                    userId: user.id,
                    email: user.email
                },
                getJwtSecret(),
                {
                    expiresIn: "1h"
                }
            );

            res.json({
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: "Login failed"
            });
        }
    });

    app.get("/profile", requireAuth, async (req, res) => {
        try {
            const result = await pool.query(
                "SELECT id, name, email, created_at FROM users WHERE id = $1",
                [req.user.userId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "User not found" });
            }

            res.json({ user: result.rows[0] });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to fetch profile" });
        }
    });

    app.put("/profile", requireAuth, async (req, res) => {
        try {
            const { name } = req.body;
            if (!name || !String(name).trim()) {
                return res.status(400).json({ message: "name is required" });
            }

            const result = await pool.query(
                `UPDATE users
                 SET name = $1
                 WHERE id = $2
                 RETURNING id, name, email, created_at`,
                [String(name).trim(), req.user.userId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "User not found" });
            }

            res.json({
                message: "Profile updated",
                user: result.rows[0]
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to update profile" });
        }
    });

    app.put("/change-password", requireAuth, async (req, res) => {
        try {
            const { currentPassword, newPassword } = req.body;

            if (!currentPassword || !newPassword) {
                return res.status(400).json({
                    message: "currentPassword and newPassword are required"
                });
            }

            if (String(newPassword).length < 6) {
                return res.status(400).json({
                    message: "New password must be at least 6 characters"
                });
            }

            const result = await pool.query(
                "SELECT id, password FROM users WHERE id = $1",
                [req.user.userId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ message: "User not found" });
            }

            const passwordMatch = await bcrypt.compare(currentPassword, result.rows[0].password);
            if (!passwordMatch) {
                return res.status(401).json({ message: "Current password is incorrect" });
            }

            const hashed = await bcrypt.hash(newPassword, 10);
            await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashed, req.user.userId]);

            res.json({ message: "Password updated successfully" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to change password" });
        }
    });

    return app;
}

module.exports = { createApp };
