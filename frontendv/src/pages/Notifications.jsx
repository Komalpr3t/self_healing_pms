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

function Notifications() {
    const notifications = [
        {
            id: 1,
            title: "Task assigned to you",
            message:
                'You have been assigned the task "Create Docker images for services".',
            time: "12 minutes ago",
            type: "task",
            unread: true
        },
        {
            id: 2,
            title: "Task completed",
            message:
                'The task "Configure Kubernetes health probes" was completed.',
            time: "38 minutes ago",
            type: "success",
            unread: true
        },
        {
            id: 3,
            title: "Project member added",
            message:
                "Rahul Sharma was added to the Self-Healing PMS project.",
            time: "1 hour ago",
            type: "user",
            unread: true
        },
        {
            id: 4,
            title: "System recovery completed",
            message:
                "Task service recovered successfully after an unhealthy instance was replaced.",
            time: "2 hours ago",
            type: "system",
            unread: false
        },
        {
            id: 5,
            title: "Task approaching deadline",
            message:
                '"Configure Prometheus monitoring" is due in 2 days.',
            time: "4 hours ago",
            type: "warning",
            unread: false
        },
        {
            id: 6,
            title: "Project activity",
            message:
                "Infrastructure Automation received 3 new task updates.",
            time: "Yesterday",
            type: "activity",
            unread: false
        }
    ];

    const getNotificationIcon = (type) => {
        switch (type) {
            case "task":
                return <ClipboardCheck size={16} />;

            case "success":
                return <CheckCircle size={16} />;

            case "user":
                return <UserPlus size={16} />;

            case "system":
                return <ShieldCheck size={16} />;

            case "warning":
                return <CircleAlert size={16} />;

            default:
                return <Bell size={16} />;
        }
    };

    const getNotificationColor = (type) => {
        switch (type) {
            case "success":
            case "system":
                return {
                    background: "var(--success-soft)",
                    color: "var(--success)"
                };

            case "warning":
                return {
                    background: "var(--warning-soft)",
                    color: "var(--warning)"
                };

            case "user":
                return {
                    background: "#f4f0ff",
                    color: "#6941c6"
                };

            default:
                return {
                    background: "var(--primary-soft)",
                    color: "var(--primary)"
                };
        }
    };

    return (
        <div>

            {/* Header */}

            <div className="page-header">

                <div>
                    <h1>Notifications</h1>

                    <p>
                        Stay up to date with tasks, projects and system events.
                    </p>
                </div>

                <button className="btn btn-secondary">
                    <CheckCheck size={14} />
                    Mark all as read
                </button>

            </div>


            {/* Summary */}

            <div
                className="stats-grid"
                style={{
                    gridTemplateColumns: "repeat(3, 1fr)",
                    marginBottom: "20px"
                }}
            >

                <div className="card stat-card">

                    <div className="stat-label">
                        Total Notifications
                    </div>

                    <div className="stat-value">
                        18
                    </div>

                    <div className="stat-meta">
                        Received recently
                    </div>

                </div>


                <div className="card stat-card">

                    <div className="stat-label">
                        Unread
                    </div>

                    <div className="stat-value">
                        3
                    </div>

                    <div className="stat-meta">
                        Require your attention
                    </div>

                </div>


                <div className="card stat-card">

                    <div className="stat-label">
                        System Events
                    </div>

                    <div className="stat-value">
                        4
                    </div>

                    <div className="stat-meta">
                        Infrastructure notifications
                    </div>

                </div>

            </div>


            {/* Notification panel */}

            <div className="card">

                <div
                    style={{
                        padding: "14px 18px",
                        borderBottom: "1px solid var(--border)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between"
                    }}
                >

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "9px"
                        }}
                    >

                        <Bell
                            size={17}
                            style={{
                                color: "var(--text-secondary)"
                            }}
                        />

                        <strong
                            style={{
                                fontSize: "12px"
                            }}
                        >
                            Recent notifications
                        </strong>

                    </div>


                    <span
                        style={{
                            fontSize: "10px",
                            color: "var(--text-muted)"
                        }}
                    >
                        3 unread
                    </span>

                </div>


                {/* Notifications */}

                <div>

                    {notifications.map((notification) => {

                        const iconStyle =
                            getNotificationColor(notification.type);

                        return (
                            <div
                                key={notification.id}
                                style={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "14px",
                                    padding: "17px 18px",
                                    background: notification.unread
                                        ? "#fcfdff"
                                        : "white",
                                    borderBottom:
                                        "1px solid var(--border)"
                                }}
                            >

                                {/* Icon */}

                                <div
                                    style={{
                                        width: "34px",
                                        height: "34px",
                                        flexShrink: 0,
                                        borderRadius: "50%",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        background:
                                            iconStyle.background,
                                        color:
                                            iconStyle.color
                                    }}
                                >
                                    {getNotificationIcon(
                                        notification.type
                                    )}
                                </div>


                                {/* Content */}

                                <div
                                    style={{
                                        flex: 1,
                                        minWidth: 0
                                    }}
                                >

                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "7px"
                                        }}
                                    >

                                        <strong
                                            style={{
                                                fontSize: "12px"
                                            }}
                                        >
                                            {notification.title}
                                        </strong>

                                        {notification.unread && (
                                            <span
                                                style={{
                                                    width: "6px",
                                                    height: "6px",
                                                    borderRadius: "50%",
                                                    background:
                                                        "var(--primary)"
                                                }}
                                            />
                                        )}

                                    </div>


                                    <p
                                        style={{
                                            margin: "5px 0 7px",
                                            fontSize: "11px",
                                            lineHeight: 1.5,
                                            color:
                                                "var(--text-secondary)"
                                        }}
                                    >
                                        {notification.message}
                                    </p>


                                    <span
                                        style={{
                                            fontSize: "9px",
                                            color:
                                                "var(--text-muted)"
                                        }}
                                    >
                                        {notification.time}
                                    </span>

                                </div>


                                {/* Actions */}

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "4px"
                                    }}
                                >

                                    {notification.unread && (
                                        <button
                                            className="icon-button"
                                            title="Mark as read"
                                        >
                                            <Check size={15} />
                                        </button>
                                    )}

                                    <button
                                        className="icon-button"
                                        title="Delete notification"
                                    >
                                        <Trash2 size={14} />
                                    </button>

                                </div>

                            </div>
                        );
                    })}

                </div>

            </div>

        </div>
    );
}

export default Notifications;