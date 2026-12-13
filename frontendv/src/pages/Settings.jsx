import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    User,
    Bell,
    Shield,
    Save,
    KeyRound,
    CheckCircle2,
    Sun,
    Moon,
    LogOut,
    X
} from "lucide-react";

import { useTheme } from "../context/useTheme";
import {
    changePassword,
    getCurrentUser,
    logoutUser,
    updateProfile,
    updateStoredUser
} from "../services/authService";

const PREFS_KEY = "pms_user_preferences";

const defaultPrefs = {
    timezone: "Asia/Kolkata",
    notifications: {
        taskAssignments: true,
        taskUpdates: true,
        projectActivity: true,
        systemEvents: true
    }
};

function loadPreferences() {
    try {
        const raw = localStorage.getItem(PREFS_KEY);
        if (!raw) return defaultPrefs;
        const parsed = JSON.parse(raw);
        return {
            timezone: parsed.timezone || defaultPrefs.timezone,
            notifications: { ...defaultPrefs.notifications, ...(parsed.notifications || {}) }
        };
    } catch {
        return defaultPrefs;
    }
}

const notificationOptions = [
    ["taskAssignments", "Task assignments", "Notify me when a task is assigned to me."],
    ["taskUpdates", "Task updates", "Notify me when tasks I'm involved with change."],
    ["projectActivity", "Project activity", "Receive updates about project activity."],
    ["systemEvents", "System events", "Receive notifications about infrastructure and recovery events."]
];

function Settings() {
    const navigate = useNavigate();
    const { theme, setTheme } = useTheme();
    const currentUser = getCurrentUser();

    const [name, setName] = useState(currentUser?.name || "User");
    const [email] = useState(currentUser?.email || "");
    const [prefs, setPrefs] = useState(loadPreferences);
    const [saving, setSaving] = useState(false);
    const [savedMessage, setSavedMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [passwordError, setPasswordError] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);

    const initials = (name || "User")
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const togglePreference = (key) => {
        setPrefs((current) => ({
            ...current,
            notifications: {
                ...current.notifications,
                [key]: !current.notifications[key]
            }
        }));
        setSavedMessage("");
    };

    const handleSave = async () => {
        setErrorMessage("");
        setSavedMessage("");
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));

        if (!name.trim()) {
            setErrorMessage("Full name cannot be empty.");
            return;
        }

        try {
            setSaving(true);
            const res = await updateProfile(name.trim());
            updateStoredUser({ name: res.user?.name || name.trim() });
            window.dispatchEvent(new Event("user-updated"));
            setSavedMessage("Profile and preferences saved.");
        } catch (err) {
            setErrorMessage(err.message || "Failed to save profile changes.");
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordError("");

        if (passwordForm.newPassword.length < 6) {
            setPasswordError("New password must be at least 6 characters.");
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        try {
            setChangingPassword(true);
            await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
            setShowPasswordModal(false);
            setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
            setSavedMessage("Password updated successfully.");
        } catch (err) {
            setPasswordError(err.message);
        } finally {
            setChangingPassword(false);
        }
    };

    const handleLogout = () => {
        logoutUser();
        navigate("/login", { replace: true });
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Settings</h1>
                    <p>Manage your account, notifications and appearance preferences.</p>
                </div>

                <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
                    <Save size={14} />
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </div>

            {savedMessage && (
                <div className="alert-banner alert-success">
                    <span>{savedMessage}</span>
                    <button type="button" className="icon-button" onClick={() => setSavedMessage("")}>
                        <X size={14} />
                    </button>
                </div>
            )}

            {errorMessage && (
                <div className="alert-banner alert-error">
                    <span>{errorMessage}</span>
                    <button type="button" className="icon-button" onClick={() => setErrorMessage("")}>
                        <X size={14} />
                    </button>
                </div>
            )}

            {/* Profile */}
            <div className="card">
                <div className="card-header">
                    <div>
                        <h3>Profile Information</h3>
                        <span style={{ display: "block", marginTop: 4, fontSize: 11, color: "var(--text-muted)" }}>
                            Update your display name and timezone
                        </span>
                    </div>
                    <User size={17} style={{ color: "var(--text-muted)" }} />
                </div>

                <div className="card-body">
                    <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 24 }}>
                        <div className="user-avatar" style={{ width: 52, height: 52, fontSize: 15 }}>
                            {initials || "U"}
                        </div>
                        <div>
                            <strong style={{ display: "block", fontSize: 14 }}>{name || "User"}</strong>
                            <span style={{ display: "block", marginTop: 3, fontSize: 11, color: "var(--text-muted)" }}>
                                {email || "Authenticated Member"}
                            </span>
                        </div>
                    </div>

                    <div className="settings-grid">
                        <div>
                            <label className="settings-label" htmlFor="settings-name">Full name</label>
                            <input
                                id="settings-name"
                                className="settings-input"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setSavedMessage("");
                                }}
                            />
                        </div>

                        <div>
                            <label className="settings-label" htmlFor="settings-email">Email address</label>
                            <input
                                id="settings-email"
                                className="settings-input"
                                value={email}
                                type="email"
                                readOnly
                            />
                        </div>

                        <div>
                            <label className="settings-label" htmlFor="settings-id">User ID</label>
                            <input
                                id="settings-id"
                                className="settings-input"
                                value={currentUser?.id ? `#${currentUser.id}` : "—"}
                                readOnly
                            />
                        </div>

                        <div>
                            <label className="settings-label" htmlFor="settings-tz">Time zone</label>
                            <select
                                id="settings-tz"
                                className="settings-input"
                                value={prefs.timezone}
                                onChange={(e) => {
                                    setPrefs((curr) => ({ ...curr, timezone: e.target.value }));
                                    setSavedMessage("");
                                }}
                            >
                                <option value="Asia/Kolkata">Asia/Kolkata</option>
                                <option value="UTC">UTC</option>
                                <option value="America/New_York">America/New_York</option>
                                <option value="Europe/London">Europe/London</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notifications */}
            <div className="card" style={{ marginTop: 20 }}>
                <div className="card-header">
                    <div>
                        <h3>Notification Preferences</h3>
                        <span style={{ display: "block", marginTop: 4, fontSize: 11, color: "var(--text-muted)" }}>
                            Choose which events you want to receive
                        </span>
                    </div>
                    <Bell size={17} style={{ color: "var(--text-muted)" }} />
                </div>

                <div className="card-body">
                    {notificationOptions.map(([key, title, description], index) => {
                        const enabled = Boolean(prefs.notifications[key]);
                        return (
                            <div
                                key={key}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 20,
                                    padding: "13px 0",
                                    borderBottom: index === notificationOptions.length - 1 ? "none" : "1px solid var(--border)"
                                }}
                            >
                                <div>
                                    <strong style={{ display: "block", fontSize: 12 }}>{title}</strong>
                                    <span style={{ display: "block", marginTop: 3, fontSize: 11, color: "var(--text-muted)" }}>
                                        {description}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={enabled}
                                    aria-label={title}
                                    className={`toggle-switch ${enabled ? "active" : ""}`}
                                    onClick={() => togglePreference(key)}
                                >
                                    <span className="toggle-thumb" />
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Appearance */}
            <div className="card" style={{ marginTop: 20 }}>
                <div className="card-header">
                    <div>
                        <h3>Appearance</h3>
                        <span style={{ display: "block", marginTop: 4, fontSize: 11, color: "var(--text-muted)" }}>
                            Choose how the application looks.
                        </span>
                    </div>
                    {theme === "light" ? (
                        <Sun size={17} style={{ color: "var(--text-muted)" }} />
                    ) : (
                        <Moon size={17} style={{ color: "var(--text-muted)" }} />
                    )}
                </div>

                <div className="card-body">
                    <div className="settings-grid">
                        <button
                            type="button"
                            onClick={() => setTheme("light")}
                            style={{
                                padding: 16,
                                textAlign: "left",
                                border: theme === "light" ? "2px solid var(--primary)" : "1px solid var(--border)",
                                borderRadius: 9,
                                background: "var(--surface)",
                                color: "var(--text)"
                            }}
                        >
                            <Sun size={18} style={{ color: theme === "light" ? "var(--primary)" : "var(--text-muted)" }} />
                            <strong style={{ display: "block", marginTop: 9, fontSize: 12 }}>Light</strong>
                            <span style={{ display: "block", marginTop: 3, fontSize: 11, color: "var(--text-muted)" }}>
                                Use the light appearance.
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTheme("dark")}
                            style={{
                                padding: 16,
                                textAlign: "left",
                                border: theme === "dark" ? "2px solid var(--primary)" : "1px solid var(--border)",
                                borderRadius: 9,
                                background: "var(--surface)",
                                color: "var(--text)"
                            }}
                        >
                            <Moon size={18} style={{ color: theme === "dark" ? "var(--primary)" : "var(--text-muted)" }} />
                            <strong style={{ display: "block", marginTop: 9, fontSize: 12 }}>Dark</strong>
                            <span style={{ display: "block", marginTop: 3, fontSize: 11, color: "var(--text-muted)" }}>
                                Use the dark appearance.
                            </span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Security */}
            <div className="card" style={{ marginTop: 20 }}>
                <div className="card-header">
                    <div>
                        <h3>Security & Session</h3>
                        <span style={{ display: "block", marginTop: 4, fontSize: 11, color: "var(--text-muted)" }}>
                            Manage authentication and account session
                        </span>
                    </div>
                    <Shield size={17} style={{ color: "var(--text-muted)" }} />
                </div>

                <div className="card-body">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, paddingBottom: 16, borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 34, height: 34, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--success-soft)", color: "var(--success)" }}>
                                <KeyRound size={16} />
                            </div>
                            <div>
                                <strong style={{ display: "block", fontSize: 12 }}>Password</strong>
                                <span style={{ display: "block", marginTop: 3, fontSize: 11, color: "var(--text-muted)" }}>
                                    Managed by Auth Service (JWT authentication)
                                </span>
                            </div>
                        </div>

                        <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(true)}>
                            Change password
                        </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, padding: "16px 0", borderBottom: "1px solid var(--border)", flexWrap: "wrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <CheckCircle2 size={17} style={{ color: "var(--text-muted)" }} />
                            <div>
                                <strong style={{ display: "block", fontSize: 12 }}>Two-factor authentication</strong>
                                <span style={{ display: "block", marginTop: 3, fontSize: 11, color: "var(--text-muted)" }}>
                                    Add an additional layer of account protection.
                                </span>
                            </div>
                        </div>

                        <span className="badge badge-neutral">Not configured</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, paddingTop: 16, flexWrap: "wrap" }}>
                        <div>
                            <strong style={{ display: "block", fontSize: 12 }}>Active Session</strong>
                            <span style={{ display: "block", marginTop: 3, fontSize: 11, color: "var(--text-muted)" }}>
                                Sign out of your account on this browser.
                            </span>
                        </div>
                        <button type="button" className="btn btn-danger-outline" onClick={handleLogout}>
                            <LogOut size={14} /> Sign out
                        </button>
                    </div>
                </div>
            </div>

            {showPasswordModal && (
                <div className="modal-backdrop" onClick={() => setShowPasswordModal(false)}>
                    <form className="modal" onSubmit={handleChangePassword} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Change Password</h3>
                            <button type="button" className="icon-button" onClick={() => setShowPasswordModal(false)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            {passwordError && <div className="alert-banner alert-error" style={{ marginBottom: 0 }}>{passwordError}</div>}
                            <div>
                                <label className="form-label" htmlFor="current-password">Current Password</label>
                                <input
                                    id="current-password"
                                    type="password"
                                    className="form-input"
                                    value={passwordForm.currentPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="new-password">New Password</label>
                                <input
                                    id="new-password"
                                    type="password"
                                    className="form-input"
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="confirm-password">Confirm New Password</label>
                                <input
                                    id="confirm-password"
                                    type="password"
                                    className="form-input"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(false)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={changingPassword}>
                                {changingPassword ? "Updating..." : "Update Password"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default Settings;
