import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Bell,
    Check,
    CheckCheck,
    CheckCircle,
    CircleAlert,
    ClipboardCheck,
    UserPlus,
    ShieldCheck,
    Trash2
} from "lucide-react";
import { getUserNotifications, markNotificationAsRead, deleteNotification } from "../services/notificationService";
import { getCurrentUser } from "../services/authService";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const reload = useCallback(async () => {
        try {
            setError("");
            const user = getCurrentUser();
            if (!user?.id) throw new Error("No authenticated user found.");
            const data = await getUserNotifications(user.id);
            const list = Array.isArray(data) ? data : data.notifications || [];
            setNotifications([...list].sort((x, y) => new Date(y.created_at || 0) - new Date(x.created_at || 0)));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        const user = getCurrentUser();

        if (!user?.id) {
            Promise.resolve().then(() => {
                if (!active) return;
                setError("No authenticated user found.");
                setLoading(false);
            });
            return () => {
                active = false;
            };
        }

        getUserNotifications(user.id)
            .then((data) => {
                if (!active) return;
                const list = Array.isArray(data) ? data : data.notifications || [];
                setNotifications([...list].sort((x, y) => new Date(y.created_at || 0) - new Date(x.created_at || 0)));
            })
            .catch((err) => {
                if (active) setError(err.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const unread = useMemo(() => notifications.filter((n) => !n.is_read).length, [notifications]);
    const visibleNotifications = useMemo(
        () => (filter === "unread" ? notifications.filter((n) => !n.is_read) : notifications),
        [notifications, filter]
    );

    const markRead = async (id) => {
        try {
            await markNotificationAsRead(id);
            await reload();
        } catch (err) {
            setError(err.message);
        }
    };

    const remove = async (id) => {
        try {
            await deleteNotification(id);
            await reload();
        } catch (err) {
            setError(err.message);
        }
    };

    const markAll = async () => {
        try {
            await Promise.all(notifications.filter((x) => !x.is_read).map((n) => markNotificationAsRead(n.id)));
            await reload();
        } catch (err) {
            setError(err.message);
        }
    };

    const icon = (type) => {
        switch (type) {
            case "task": return <ClipboardCheck size={16} />;
            case "success": return <CheckCircle size={16} />;
            case "user": return <UserPlus size={16} />;
            case "system": return <ShieldCheck size={16} />;
            case "warning": return <CircleAlert size={16} />;
            default: return <Bell size={16} />;
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Notifications</h1>
                    <p>Stay up to date with tasks, projects and system events.</p>
                </div>
                <button className="btn btn-secondary" onClick={markAll} disabled={!unread}>
                    <CheckCheck size={14} /> Mark all as read
                </button>
            </div>

            {error && <div className="alert-banner alert-error">{error}</div>}

            <div className="stats-grid-3">
                <div className="card stat-card">
                    <div className="stat-label">Total Notifications</div>
                    <div className="stat-value">{loading ? "—" : notifications.length}</div>
                    <div className="stat-meta">From notification service</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-label">Unread</div>
                    <div className="stat-value">{loading ? "—" : unread}</div>
                    <div className="stat-meta">Require your attention</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-label">Read</div>
                    <div className="stat-value">{loading ? "—" : notifications.length - unread}</div>
                    <div className="stat-meta">Already reviewed</div>
                </div>
            </div>

            <div className="card">
                <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    <strong style={{ fontSize: 13 }}>Recent notifications</strong>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                            type="button"
                            className={`btn btn-sm ${filter === "all" ? "btn-primary" : "btn-secondary"}`}
                            onClick={() => setFilter("all")}
                        >
                            All
                        </button>
                        <button
                            type="button"
                            className={`btn btn-sm ${filter === "unread" ? "btn-primary" : "btn-secondary"}`}
                            onClick={() => setFilter("unread")}
                        >
                            Unread ({unread})
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div style={{ padding: 20, fontSize: 12, color: "var(--text-muted)" }}>Loading notifications...</div>
                ) : visibleNotifications.length === 0 ? (
                    <div className="empty-state">
                        <Bell size={26} />
                        <h3>{filter === "unread" ? "No unread notifications" : "No notifications yet"}</h3>
                        <p>{filter === "unread" ? "You're all caught up!" : "Task and system alerts will appear here."}</p>
                    </div>
                ) : (
                    <div>
                        {visibleNotifications.map((n, index) => (
                            <div
                                key={n.id}
                                style={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: 14,
                                    padding: "16px 18px",
                                    background: !n.is_read ? "var(--primary-soft)" : "transparent",
                                    borderBottom: index === visibleNotifications.length - 1 ? "none" : "1px solid var(--border)"
                                }}
                            >
                                <div style={{ width: 34, height: 34, flexShrink: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface)", color: "var(--primary)", border: "1px solid var(--border)" }}>
                                    {icon(n.type)}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <strong style={{ fontSize: 12, display: "block" }}>
                                        {n.type ? String(n.type).charAt(0).toUpperCase() + String(n.type).slice(1) : "Notification"}
                                    </strong>
                                    <p style={{ margin: "5px 0", fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                                        {n.message}
                                    </p>
                                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                                        {n.created_at ? new Date(n.created_at).toLocaleString() : ""}
                                    </span>
                                </div>
                                <div style={{ display: "flex", gap: 5 }}>
                                    {!n.is_read && (
                                        <button type="button" className="icon-button" title="Mark as read" onClick={() => markRead(n.id)}>
                                            <Check size={15} />
                                        </button>
                                    )}
                                    <button type="button" className="icon-button" title="Delete notification" onClick={() => remove(n.id)}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Notifications;
