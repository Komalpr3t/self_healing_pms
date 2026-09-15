import {
    CheckCircle2,
    Clock3,
    FolderKanban,
    ListTodo,
    Activity,
    ArrowUpRight,
    HeartPulse,
    AlertCircle
} from "lucide-react";

function Dashboard() {
    const stats = [
        {
            label: "Total Projects",
            value: "8",
            meta: "2 active this week",
            icon: FolderKanban
        },
        {
            label: "Open Tasks",
            value: "24",
            meta: "7 due this week",
            icon: ListTodo
        },
        {
            label: "Completed Tasks",
            value: "61",
            meta: "82% completion rate",
            icon: CheckCircle2
        },
        {
            label: "System Status",
            value: "Healthy",
            meta: "All services operational",
            icon: HeartPulse
        }
    ];

    const projects = [
        {
            name: "Self-Healing PMS",
            description: "Core project management platform",
            tasks: "18 / 24",
            status: "Active"
        },
        {
            name: "Infrastructure Automation",
            description: "Terraform and Kubernetes infrastructure",
            tasks: "11 / 16",
            status: "Active"
        },
        {
            name: "Monitoring Stack",
            description: "Prometheus and Grafana observability",
            tasks: "8 / 12",
            status: "Active"
        },
        {
            name: "Security Pipeline",
            description: "CI security scanning and validation",
            tasks: "6 / 9",
            status: "Planning"
        }
    ];

    const activities = [
        {
            title: "Task completed",
            description: '“Configure Kubernetes health probes” was completed',
            time: "12 minutes ago",
            type: "success"
        },
        {
            title: "New task assigned",
            description: '“Configure Prometheus alerts” was assigned to Alex',
            time: "38 minutes ago",
            type: "info"
        },
        {
            title: "Project updated",
            description: "Infrastructure Automation was updated",
            time: "1 hour ago",
            type: "info"
        },
        {
            title: "System recovered",
            description: "Task service recovered after pod restart",
            time: "2 hours ago",
            type: "success"
        }
    ];

    return (
        <div>

            {/* Page Header */}

            <div className="page-header">

                <div>
                    <h1>Overview</h1>

                    <p>
                        Monitor your projects, tasks and system health.
                    </p>
                </div>

                <button className="btn btn-primary">
                    <FolderKanban size={15} />
                    New Project
                </button>

            </div>


            {/* Statistics */}

            <div className="stats-grid">

                {stats.map((stat) => {

                    const Icon = stat.icon;

                    return (
                        <div
                            className="card stat-card"
                            key={stat.label}
                        >

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center"
                                }}
                            >

                                <span className="stat-label">
                                    {stat.label}
                                </span>

                                <Icon
                                    size={18}
                                    strokeWidth={1.8}
                                    style={{
                                        color: "var(--primary)"
                                    }}
                                />

                            </div>

                            <div className="stat-value">
                                {stat.value}
                            </div>

                            <div className="stat-meta">
                                {stat.meta}
                            </div>

                        </div>
                    );
                })}

            </div>


            {/* Main Grid */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.6fr) minmax(280px, 1fr)",
                    gap: "20px",
                    marginBottom: "20px"
                }}
            >

                {/* Projects */}

                <div className="card">

                    <div className="card-header">

                        <h3>Recent Projects</h3>

                        <button
                            className="btn btn-secondary"
                            style={{
                                height: "32px",
                                padding: "0 10px"
                            }}
                        >
                            View all
                            <ArrowUpRight size={13} />
                        </button>

                    </div>

                    <div className="table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Project</th>
                                    <th>Tasks</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>

                                {projects.map((project) => (

                                    <tr key={project.name}>

                                        <td>

                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px"
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        width: "32px",
                                                        height: "32px",
                                                        borderRadius: "7px",
                                                        background:
                                                            "var(--primary-soft)",
                                                        color:
                                                            "var(--primary)",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent:
                                                            "center"
                                                    }}
                                                >
                                                    <FolderKanban size={15} />
                                                </div>

                                                <div>

                                                    <div
                                                        style={{
                                                            fontWeight: 600
                                                        }}
                                                    >
                                                        {project.name}
                                                    </div>

                                                    <div
                                                        style={{
                                                            marginTop: "3px",
                                                            fontSize: "10px",
                                                            color:
                                                                "var(--text-muted)"
                                                        }}
                                                    >
                                                        {project.description}
                                                    </div>

                                                </div>

                                            </div>

                                        </td>

                                        <td>
                                            {project.tasks}
                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    project.status === "Active"
                                                        ? "badge badge-success"
                                                        : "badge badge-neutral"
                                                }
                                            >
                                                {project.status}
                                            </span>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>


                {/* System Health */}

                <div className="card">

                    <div className="card-header">

                        <h3>System Health</h3>

                        <HeartPulse
                            size={18}
                            style={{
                                color: "var(--success)"
                            }}
                        />

                    </div>

                    <div className="card-body">

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                marginBottom: "22px"
                            }}
                        >

                            <div
                                style={{
                                    width: "42px",
                                    height: "42px",
                                    borderRadius: "50%",
                                    background:
                                        "var(--success-soft)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center"
                                }}
                            >
                                <CheckCircle2
                                    size={22}
                                    style={{
                                        color: "var(--success)"
                                    }}
                                />
                            </div>

                            <div>

                                <strong
                                    style={{
                                        fontSize: "14px"
                                    }}
                                >
                                    All systems operational
                                </strong>

                                <div
                                    style={{
                                        fontSize: "10px",
                                        color:
                                            "var(--text-muted)",
                                        marginTop: "3px"
                                    }}
                                >
                                    Last checked just now
                                </div>

                            </div>

                        </div>


                        {/* Services */}

                        {[
                            ["Auth Service", "Healthy"],
                            ["Project Service", "Healthy"],
                            ["Task Service", "Healthy"],
                            ["Activity Service", "Healthy"],
                            ["Notification Service", "Healthy"]
                        ].map(([name, status]) => (

                            <div
                                key={name}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent:
                                        "space-between",
                                    padding: "9px 0",
                                    borderTop:
                                        "1px solid var(--border)"
                                }}
                            >

                                <span
                                    style={{
                                        fontSize: "11px"
                                    }}
                                >
                                    {name}
                                </span>

                                <span className="badge badge-success">
                                    <span
                                        style={{
                                            width: "5px",
                                            height: "5px",
                                            borderRadius: "50%",
                                            background:
                                                "var(--success)",
                                            marginRight: "5px"
                                        }}
                                    />

                                    {status}
                                </span>

                            </div>

                        ))}

                    </div>

                </div>

            </div>


            {/* Bottom Grid */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1.6fr) minmax(280px, 1fr)",
                    gap: "20px"
                }}
            >

                {/* Activity */}

                <div className="card">

                    <div className="card-header">

                        <h3>Recent Activity</h3>

                        <Activity
                            size={17}
                            style={{
                                color:
                                    "var(--text-muted)"
                            }}
                        />

                    </div>

                    <div className="card-body">

                        {activities.map((activity, index) => (

                            <div
                                key={index}
                                style={{
                                    display: "flex",
                                    gap: "12px",
                                    paddingBottom:
                                        index === activities.length - 1
                                            ? 0
                                            : "17px",
                                    marginBottom:
                                        index === activities.length - 1
                                            ? 0
                                            : "17px",
                                    borderBottom:
                                        index === activities.length - 1
                                            ? "none"
                                            : "1px solid var(--border)"
                                }}
                            >

                                <div
                                    style={{
                                        width: "30px",
                                        height: "30px",
                                        flexShrink: 0,
                                        borderRadius: "50%",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent:
                                            "center",
                                        background:
                                            activity.type === "success"
                                                ? "var(--success-soft)"
                                                : "var(--primary-soft)"
                                    }}
                                >

                                    {activity.type === "success" ? (
                                        <CheckCircle2
                                            size={15}
                                            style={{
                                                color:
                                                    "var(--success)"
                                            }}
                                        />
                                    ) : (
                                        <Activity
                                            size={15}
                                            style={{
                                                color:
                                                    "var(--primary)"
                                            }}
                                        />
                                    )}

                                </div>

                                <div style={{ flex: 1 }}>

                                    <strong
                                        style={{
                                            display: "block",
                                            fontSize: "12px",
                                            fontWeight: 600
                                        }}
                                    >
                                        {activity.title}
                                    </strong>

                                    <div
                                        style={{
                                            marginTop: "3px",
                                            fontSize: "11px",
                                            color:
                                                "var(--text-secondary)"
                                        }}
                                    >
                                        {activity.description}
                                    </div>

                                    <div
                                        style={{
                                            marginTop: "5px",
                                            fontSize: "10px",
                                            color:
                                                "var(--text-muted)"
                                        }}
                                    >
                                        {activity.time}
                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                </div>


                {/* Task Summary */}

                <div className="card">

                    <div className="card-header">

                        <h3>Task Summary</h3>

                        <Clock3
                            size={17}
                            style={{
                                color:
                                    "var(--text-muted)"
                            }}
                        />

                    </div>

                    <div className="card-body">

                        <div
                            style={{
                                display: "flex",
                                justifyContent:
                                    "space-between",
                                marginBottom: "8px"
                            }}
                        >

                            <span
                                style={{
                                    fontSize: "11px",
                                    color:
                                        "var(--text-secondary)"
                                }}
                            >
                                Completion
                            </span>

                            <strong
                                style={{
                                    fontSize: "11px"
                                }}
                            >
                                72%
                            </strong>

                        </div>

                        <div
                            style={{
                                height: "7px",
                                borderRadius: "10px",
                                background:
                                    "#eef0f3",
                                overflow: "hidden"
                            }}
                        >

                            <div
                                style={{
                                    width: "72%",
                                    height: "100%",
                                    background:
                                        "var(--primary)",
                                    borderRadius: "10px"
                                }}
                            />

                        </div>


                        <div
                            style={{
                                marginTop: "24px",
                                display: "grid",
                                gap: "13px"
                            }}
                        >

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent:
                                        "space-between"
                                }}
                            >
                                <span
                                    style={{
                                        fontSize: "11px",
                                        color:
                                            "var(--text-secondary)"
                                    }}
                                >
                                    To Do
                                </span>

                                <strong
                                    style={{
                                        fontSize: "11px"
                                    }}
                                >
                                    9
                                </strong>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent:
                                        "space-between"
                                }}
                            >
                                <span
                                    style={{
                                        fontSize: "11px",
                                        color:
                                            "var(--text-secondary)"
                                    }}
                                >
                                    In Progress
                                </span>

                                <strong
                                    style={{
                                        fontSize: "11px"
                                    }}
                                >
                                    15
                                </strong>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent:
                                        "space-between"
                                }}
                            >
                                <span
                                    style={{
                                        fontSize: "11px",
                                        color:
                                            "var(--text-secondary)"
                                    }}
                                >
                                    Completed
                                </span>

                                <strong
                                    style={{
                                        fontSize: "11px"
                                    }}
                                >
                                    61
                                </strong>
                            </div>

                        </div>


                        <div
                            style={{
                                marginTop: "22px",
                                padding: "12px",
                                borderRadius: "8px",
                                background:
                                    "var(--warning-soft)",
                                display: "flex",
                                gap: "8px"
                            }}
                        >

                            <AlertCircle
                                size={15}
                                style={{
                                    color:
                                        "var(--warning)",
                                    flexShrink: 0
                                }}
                            />

                            <span
                                style={{
                                    fontSize: "10px",
                                    lineHeight: 1.5,
                                    color:
                                        "#8a4b08"
                                }}
                            >
                                3 tasks are approaching
                                their due date.
                            </span>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Dashboard;