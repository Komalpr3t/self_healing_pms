import {
    Activity as ActivityIcon,
    CheckCircle2,
    CircleUserRound,
    FolderKanban,
    Bell,
    ShieldCheck,
    Clock3,
    Filter,
    Search
} from "lucide-react";

function Activity() {
    const activities = [
        {
            id: 1,
            title: "Task completed",
            description:
                'Alex Morgan completed "Configure Kubernetes health probes".',
            project: "Self-Healing PMS",
            time: "12 minutes ago",
            icon: CheckCircle2,
            type: "success"
        },
        {
            id: 2,
            title: "Task assigned",
            description:
                'Rahul Sharma was assigned "Configure Prometheus monitoring".',
            project: "Monitoring Stack",
            time: "38 minutes ago",
            icon: CircleUserRound,
            type: "info"
        },
        {
            id: 3,
            title: "Task created",
            description:
                'A new task "Create EKS infrastructure" was created.',
            project: "Infrastructure Automation",
            time: "1 hour ago",
            icon: ActivityIcon,
            type: "info"
        },
        {
            id: 4,
            title: "Project updated",
            description:
                "The Infrastructure Automation project was updated.",
            project: "Infrastructure Automation",
            time: "2 hours ago",
            icon: FolderKanban,
            type: "info"
        },
        {
            id: 5,
            title: "Notification generated",
            description:
                "A task assignment notification was generated for Priya Singh.",
            project: "Security Pipeline",
            time: "3 hours ago",
            icon: Bell,
            type: "warning"
        },
        {
            id: 6,
            title: "System recovered",
            description:
                "Task service recovered after an unhealthy application instance was replaced.",
            project: "Self-Healing PMS",
            time: "5 hours ago",
            icon: ShieldCheck,
            type: "success"
        },
        {
            id: 7,
            title: "Task updated",
            description:
                'The status of "Configure Argo CD deployment" was changed to To Do.',
            project: "Infrastructure Automation",
            time: "Yesterday",
            icon: ActivityIcon,
            type: "info"
        },
        {
            id: 8,
            title: "Member added",
            description:
                "Rahul Sharma was added as a project member.",
            project: "Self-Healing PMS",
            time: "Yesterday",
            icon: CircleUserRound,
            type: "info"
        }
    ];

    const getIconBackground = (type) => {
        if (type === "success") {
            return "var(--success-soft)";
        }

        if (type === "warning") {
            return "var(--warning-soft)";
        }

        return "var(--primary-soft)";
    };

    const getIconColor = (type) => {
        if (type === "success") {
            return "var(--success)";
        }

        if (type === "warning") {
            return "var(--warning)";
        }

        return "var(--primary)";
    };

    return (
        <div>

            {/* Header */}

            <div className="page-header">

                <div>
                    <h1>Activity</h1>

                    <p>
                        Track changes and events across your projects.
                    </p>
                </div>

                <button className="btn btn-secondary">
                    <Filter size={14} />
                    Filter activity
                </button>

            </div>


            {/* Activity summary */}

            <div
                className="stats-grid"
                style={{
                    gridTemplateColumns: "repeat(3, 1fr)",
                    marginBottom: "20px"
                }}
            >

                <div className="card stat-card">

                    <div className="stat-label">
                        Events Today
                    </div>

                    <div className="stat-value">
                        32
                    </div>

                    <div className="stat-meta">
                        Across all projects
                    </div>

                </div>


                <div className="card stat-card">

                    <div className="stat-label">
                        Tasks Updated
                    </div>

                    <div className="stat-value">
                        18
                    </div>

                    <div className="stat-meta">
                        In the last 24 hours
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
                        Infrastructure activity
                    </div>

                </div>

            </div>


            {/* Activity panel */}

            <div className="card">

                {/* Search / filters */}

                <div
                    style={{
                        padding: "14px 18px",
                        borderBottom: "1px solid var(--border)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "15px"
                    }}
                >

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "9px",
                            color: "var(--text-muted)",
                            flex: 1,
                            maxWidth: "400px"
                        }}
                    >

                        <Search size={16} />

                        <input
                            type="text"
                            placeholder="Search activity..."
                            style={{
                                width: "100%",
                                border: "none",
                                outline: "none",
                                background: "transparent",
                                fontSize: "12px"
                            }}
                        />

                    </div>


                    <button
                        className="btn btn-secondary"
                        style={{
                            height: "34px"
                        }}
                    >
                        All events
                    </button>

                </div>


                {/* Timeline */}

                <div className="card-body">

                    <div
                        style={{
                            maxWidth: "850px"
                        }}
                    >

                        {activities.map((activity, index) => {

                            const Icon = activity.icon;

                            return (
                                <div
                                    key={activity.id}
                                    style={{
                                        display: "flex",
                                        gap: "15px",
                                        position: "relative",
                                        paddingBottom:
                                            index === activities.length - 1
                                                ? 0
                                                : "24px",
                                        marginBottom:
                                            index === activities.length - 1
                                                ? 0
                                                : "4px"
                                    }}
                                >

                                    {/* Timeline line */}

                                    {index !== activities.length - 1 && (
                                        <div
                                            style={{
                                                position: "absolute",
                                                left: "16px",
                                                top: "34px",
                                                bottom: "0",
                                                width: "1px",
                                                background:
                                                    "var(--border)"
                                            }}
                                        />
                                    )}


                                    {/* Event icon */}

                                    <div
                                        style={{
                                            width: "33px",
                                            height: "33px",
                                            flexShrink: 0,
                                            borderRadius: "50%",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            background:
                                                getIconBackground(
                                                    activity.type
                                                ),
                                            color:
                                                getIconColor(
                                                    activity.type
                                                ),
                                            position: "relative",
                                            zIndex: 1
                                        }}
                                    >

                                        <Icon size={16} />

                                    </div>


                                    {/* Event content */}

                                    <div
                                        style={{
                                            flex: 1,
                                            paddingTop: "1px"
                                        }}
                                    >

                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                gap: "15px"
                                            }}
                                        >

                                            <strong
                                                style={{
                                                    fontSize: "12px",
                                                    fontWeight: 600
                                                }}
                                            >
                                                {activity.title}
                                            </strong>

                                            <span
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "4px",
                                                    whiteSpace: "nowrap",
                                                    fontSize: "9px",
                                                    color:
                                                        "var(--text-muted)"
                                                }}
                                            >
                                                <Clock3 size={10} />
                                                {activity.time}
                                            </span>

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
                                            {activity.description}
                                        </p>


                                        <span
                                            className="badge badge-neutral"
                                        >
                                            {activity.project}
                                        </span>

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Activity;