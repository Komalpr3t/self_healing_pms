import {
    User,
    Bell,
    Shield,
    Save,
    KeyRound,
    CheckCircle2,
    Sun,
    Moon
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";

function Settings() {
    const { theme, setTheme } = useTheme();

    return (
        <div>

            {/* Header */}

            <div className="page-header">

                <div>
                    <h1>Settings</h1>

                    <p>
                        Manage your account, notifications and security preferences.
                    </p>
                </div>

                <button className="btn btn-primary">
                    <Save size={14} />
                    Save Changes
                </button>

            </div>


            {/* Profile */}

            <div className="card">

                <div className="card-header">

                    <div>
                        <h3>Profile Information</h3>

                        <span
                            style={{
                                display: "block",
                                marginTop: "4px",
                                fontSize: "10px",
                                color: "var(--text-muted)"
                            }}
                        >
                            Update your personal information
                        </span>
                    </div>

                    <User
                        size={17}
                        style={{
                            color: "var(--text-muted)"
                        }}
                    />

                </div>


                <div className="card-body">

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "13px",
                            marginBottom: "24px"
                        }}
                    >

                        <div
                            className="user-avatar"
                            style={{
                                width: "52px",
                                height: "52px",
                                fontSize: "15px"
                            }}
                        >
                            A
                        </div>

                        <div>

                            <strong
                                style={{
                                    display: "block",
                                    fontSize: "13px"
                                }}
                            >
                                Alex Morgan
                            </strong>

                            <span
                                style={{
                                    display: "block",
                                    marginTop: "3px",
                                    fontSize: "10px",
                                    color: "var(--text-muted)"
                                }}
                            >
                                Administrator
                            </span>

                        </div>

                    </div>


                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: "18px"
                        }}
                    >

                        <div>

                            <label className="settings-label">
                                Full name
                            </label>

                            <input
                                className="settings-input"
                                defaultValue="Alex Morgan"
                            />

                        </div>


                        <div>

                            <label className="settings-label">
                                Email address
                            </label>

                            <input
                                className="settings-input"
                                defaultValue="alex@example.com"
                                type="email"
                            />

                        </div>


                        <div>

                            <label className="settings-label">
                                Role
                            </label>

                            <input
                                className="settings-input"
                                defaultValue="Administrator"
                                readOnly
                            />

                        </div>


                        <div>

                            <label className="settings-label">
                                Time zone
                            </label>

                            <select className="settings-input">

                                <option>
                                    Asia/Kolkata
                                </option>

                                <option>
                                    UTC
                                </option>

                                <option>
                                    America/New_York
                                </option>

                            </select>

                        </div>

                    </div>

                </div>

            </div>


            {/* Notifications */}

            <div
                className="card"
                style={{
                    marginTop: "20px"
                }}
            >

                <div className="card-header">

                    <div>
                        <h3>Notification Preferences</h3>

                        <span
                            style={{
                                display: "block",
                                marginTop: "4px",
                                fontSize: "10px",
                                color: "var(--text-muted)"
                            }}
                        >
                            Choose which events you want to receive
                        </span>
                    </div>

                    <Bell
                        size={17}
                        style={{
                            color: "var(--text-muted)"
                        }}
                    />

                </div>


                <div className="card-body">

                    {[
                        [
                            "Task assignments",
                            "Notify me when a task is assigned to me."
                        ],
                        [
                            "Task updates",
                            "Notify me when tasks I'm involved with change."
                        ],
                        [
                            "Project activity",
                            "Receive updates about project activity."
                        ],
                        [
                            "System events",
                            "Receive notifications about infrastructure and recovery events."
                        ]
                    ].map(([title, description], index) => (

                        <div
                            key={title}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "20px",
                                padding: "13px 0",
                                borderBottom:
                                    index === 3
                                        ? "none"
                                        : "1px solid var(--border)"
                            }}
                        >

                            <div>

                                <strong
                                    style={{
                                        display: "block",
                                        fontSize: "11px"
                                    }}
                                >
                                    {title}
                                </strong>

                                <span
                                    style={{
                                        display: "block",
                                        marginTop: "3px",
                                        fontSize: "9px",
                                        color: "var(--text-muted)"
                                    }}
                                >
                                    {description}
                                </span>

                            </div>


                            <div
                                style={{
                                    width: "34px",
                                    height: "20px",
                                    padding: "2px",
                                    borderRadius: "20px",
                                    background: "var(--primary)",
                                    flexShrink: 0
                                }}
                            >

                                <div
                                    style={{
                                        width: "16px",
                                        height: "16px",
                                        marginLeft: "14px",
                                        borderRadius: "50%",
                                        background: "white"
                                    }}
                                />

                            </div>

                        </div>

                    ))}

                </div>

            </div>


            {/* Appearance */}

            <div
                className="card"
                style={{
                    marginTop: "20px"
                }}
            >

                <div className="card-header">

                    <div>
                        <h3>Appearance</h3>

                        <span
                            style={{
                                display: "block",
                                marginTop: "4px",
                                fontSize: "10px",
                                color: "var(--text-muted)"
                            }}
                        >
                            Choose how the application looks.
                        </span>
                    </div>

                    {theme === "light" ? (
                        <Sun
                            size={17}
                            style={{
                                color: "var(--text-muted)"
                            }}
                        />
                    ) : (
                        <Moon
                            size={17}
                            style={{
                                color: "var(--text-muted)"
                            }}
                        />
                    )}

                </div>


                <div className="card-body">

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: "12px"
                        }}
                    >

                        {/* Light */}

                        <button
                            onClick={() => setTheme("light")}
                            style={{
                                padding: "16px",
                                textAlign: "left",
                                border:
                                    theme === "light"
                                        ? "2px solid var(--primary)"
                                        : "1px solid var(--border)",
                                borderRadius: "9px",
                                background: "var(--surface)",
                                color: "var(--text)",
                                cursor: "pointer"
                            }}
                        >

                            <Sun
                                size={18}
                                style={{
                                    color:
                                        theme === "light"
                                            ? "var(--primary)"
                                            : "var(--text-muted)"
                                }}
                            />

                            <strong
                                style={{
                                    display: "block",
                                    marginTop: "9px",
                                    fontSize: "11px"
                                }}
                            >
                                Light
                            </strong>

                            <span
                                style={{
                                    display: "block",
                                    marginTop: "3px",
                                    fontSize: "9px",
                                    color: "var(--text-muted)"
                                }}
                            >
                                Use the light appearance.
                            </span>

                        </button>


                        {/* Dark */}

                        <button
                            onClick={() => setTheme("dark")}
                            style={{
                                padding: "16px",
                                textAlign: "left",
                                border:
                                    theme === "dark"
                                        ? "2px solid var(--primary)"
                                        : "1px solid var(--border)",
                                borderRadius: "9px",
                                background: "var(--surface)",
                                color: "var(--text)",
                                cursor: "pointer"
                            }}
                        >

                            <Moon
                                size={18}
                                style={{
                                    color:
                                        theme === "dark"
                                            ? "var(--primary)"
                                            : "var(--text-muted)"
                                }}
                            />

                            <strong
                                style={{
                                    display: "block",
                                    marginTop: "9px",
                                    fontSize: "11px"
                                }}
                            >
                                Dark
                            </strong>

                            <span
                                style={{
                                    display: "block",
                                    marginTop: "3px",
                                    fontSize: "9px",
                                    color: "var(--text-muted)"
                                }}
                            >
                                Use the dark appearance.
                            </span>

                        </button>

                    </div>

                </div>

            </div>


            {/* Security */}

            <div
                className="card"
                style={{
                    marginTop: "20px"
                }}
            >

                <div className="card-header">

                    <div>
                        <h3>Security</h3>

                        <span
                            style={{
                                display: "block",
                                marginTop: "4px",
                                fontSize: "10px",
                                color: "var(--text-muted)"
                            }}
                        >
                            Manage authentication and account security
                        </span>
                    </div>

                    <Shield
                        size={17}
                        style={{
                            color: "var(--text-muted)"
                        }}
                    />

                </div>


                <div className="card-body">

                    {/* Password */}

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "20px",
                            paddingBottom: "16px",
                            borderBottom: "1px solid var(--border)"
                        }}
                    >

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px"
                            }}
                        >

                            <div
                                style={{
                                    width: "34px",
                                    height: "34px",
                                    borderRadius: "8px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    background: "var(--success-soft)",
                                    color: "var(--success)"
                                }}
                            >
                                <KeyRound size={16} />
                            </div>

                            <div>

                                <strong
                                    style={{
                                        display: "block",
                                        fontSize: "11px"
                                    }}
                                >
                                    Password
                                </strong>

                                <span
                                    style={{
                                        display: "block",
                                        marginTop: "3px",
                                        fontSize: "9px",
                                        color: "var(--text-muted)"
                                    }}
                                >
                                    Last changed 30 days ago
                                </span>

                            </div>

                        </div>


                        <button className="btn btn-secondary">
                            Change password
                        </button>

                    </div>


                    {/* Two factor */}

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "20px",
                            paddingTop: "16px"
                        }}
                    >

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px"
                            }}
                        >

                            <CheckCircle2
                                size={17}
                                style={{
                                    color: "var(--text-muted)"
                                }}
                            />

                            <div>

                                <strong
                                    style={{
                                        display: "block",
                                        fontSize: "11px"
                                    }}
                                >
                                    Two-factor authentication
                                </strong>

                                <span
                                    style={{
                                        display: "block",
                                        marginTop: "3px",
                                        fontSize: "9px",
                                        color: "var(--text-muted)"
                                    }}
                                >
                                    Add an additional layer of account protection.
                                </span>

                            </div>

                        </div>


                        <span className="badge badge-neutral">
                            Not configured
                        </span>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Settings;