import {
    ArrowLeft,
    MoreHorizontal,
    Users,
    CheckCircle2,
    Clock3,
    Circle,
    Activity,
    Plus,
    CalendarDays
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

function ProjectDetails() {
    const { id } = useParams();

    const tasks = [
        {
            title: "Configure Kubernetes health probes",
            status: "Completed",
            priority: "High",
            assignee: "AM"
        },
        {
            title: "Create Docker images for services",
            status: "In Progress",
            priority: "High",
            assignee: "AM"
        },
        {
            title: "Configure Prometheus monitoring",
            status: "In Progress",
            priority: "Medium",
            assignee: "RK"
        },
        {
            title: "Create EKS infrastructure",
            status: "To Do",
            priority: "High",
            assignee: "AM"
        },
        {
            title: "Configure Argo CD deployment",
            status: "To Do",
            priority: "Medium",
            assignee: "PS"
        }
    ];

    const activities = [
        {
            action: "Task completed",
            description:
                '“Configure Kubernetes health probes” was completed.',
            time: "12 minutes ago"
        },
        {
            action: "Task updated",
            description:
                '“Configure Prometheus monitoring” moved to In Progress.',
            time: "38 minutes ago"
        },
        {
            action: "Project updated",
            description:
                "Project description and deployment settings were updated.",
            time: "1 hour ago"
        },
        {
            action: "Member added",
            description:
                "Rahul Sharma was added to the project.",
            time: "Yesterday"
        }
    ];

    return (
        <div>

            {/* Back navigation */}

            <Link
                to="/projects"
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "var(--text-secondary)",
                    textDecoration: "none",
                    fontSize: "11px",
                    marginBottom: "18px"
                }}
            >
                <ArrowLeft size={14} />
                Back to Projects
            </Link>


            {/* Project Header */}

            <div
                className="card"
                style={{
                    padding: "22px",
                    marginBottom: "20px"
                }}
            >

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "20px"
                    }}
                >

                    <div
                        style={{
                            display: "flex",
                            gap: "14px"
                        }}
                    >

                        <div
                            style={{
                                width: "46px",
                                height: "46px",
                                flexShrink: 0,
                                borderRadius: "10px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background:
                                    "var(--primary-soft)",
                                color: "var(--primary)"
                            }}
                        >
                            <CheckCircle2 size={22} />
                        </div>


                        <div>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "9px",
                                    flexWrap: "wrap"
                                }}
                            >

                                <h1
                                    style={{
                                        margin: 0,
                                        fontSize: "21px",
                                        letterSpacing: "-0.4px"
                                    }}
                                >
                                    Self-Healing PMS
                                </h1>

                                <span className="badge badge-success">
                                    Active
                                </span>

                            </div>

                            <p
                                style={{
                                    margin: "7px 0 0",
                                    fontSize: "12px",
                                    color: "var(--text-secondary)",
                                    lineHeight: 1.5
                                }}
                            >
                                Core project management platform with
                                automated infrastructure recovery.
                            </p>

                        </div>

                    </div>


                    <button
                        className="icon-button"
                        style={{
                            border: "1px solid var(--border)"
                        }}
                    >
                        <MoreHorizontal size={18} />
                    </button>

                </div>


                {/* Project metadata */}

                <div
                    style={{
                        display: "flex",
                        gap: "28px",
                        marginTop: "23px",
                        paddingTop: "18px",
                        borderTop: "1px solid var(--border)",
                        flexWrap: "wrap"
                    }}
                >

                    <div>
                        <span
                            style={{
                                display: "block",
                                fontSize: "9px",
                                color: "var(--text-muted)",
                                marginBottom: "4px"
                            }}
                        >
                            OWNER
                        </span>

                        <strong
                            style={{
                                fontSize: "11px"
                            }}
                        >
                            Alex Morgan
                        </strong>
                    </div>


                    <div>
                        <span
                            style={{
                                display: "block",
                                fontSize: "9px",
                                color: "var(--text-muted)",
                                marginBottom: "4px"
                            }}
                        >
                            CREATED
                        </span>

                        <strong
                            style={{
                                fontSize: "11px"
                            }}
                        >
                            September 2, 2026
                        </strong>
                    </div>


                    <div>
                        <span
                            style={{
                                display: "block",
                                fontSize: "9px",
                                color: "var(--text-muted)",
                                marginBottom: "4px"
                            }}
                        >
                            TASKS
                        </span>

                        <strong
                            style={{
                                fontSize: "11px"
                            }}
                        >
                            24 total
                        </strong>
                    </div>


                    <div>
                        <span
                            style={{
                                display: "block",
                                fontSize: "9px",
                                color: "var(--text-muted)",
                                marginBottom: "4px"
                            }}
                        >
                            PROGRESS
                        </span>

                        <strong
                            style={{
                                fontSize: "11px"
                            }}
                        >
                            75%
                        </strong>
                    </div>

                </div>

            </div>


            {/* Content */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "minmax(0, 1.7fr) minmax(280px, 1fr)",
                    gap: "20px"
                }}
            >

                {/* Tasks */}

                <div className="card">

                    <div className="card-header">

                        <div>
                            <h3>Tasks</h3>

                            <span
                                style={{
                                    display: "block",
                                    marginTop: "4px",
                                    fontSize: "10px",
                                    color: "var(--text-muted)"
                                }}
                            >
                                Work items for this project
                            </span>
                        </div>


                        <button
                            className="btn btn-primary"
                            style={{
                                height: "32px"
                            }}
                        >
                            <Plus size={14} />
                            Add Task
                        </button>

                    </div>


                    <div className="table-wrapper">

                        <table>

                            <thead>

                                <tr>
                                    <th>Task</th>
                                    <th>Status</th>
                                    <th>Priority</th>
                                    <th>Assignee</th>
                                </tr>

                            </thead>


                            <tbody>

                                {tasks.map((task) => (

                                    <tr key={task.title}>

                                        <td>

                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "8px"
                                                }}
                                            >

                                                {task.status === "Completed" ? (
                                                    <CheckCircle2
                                                        size={15}
                                                        style={{
                                                            color:
                                                                "var(--success)"
                                                        }}
                                                    />
                                                ) : task.status === "In Progress" ? (
                                                    <Clock3
                                                        size={15}
                                                        style={{
                                                            color:
                                                                "var(--primary)"
                                                        }}
                                                    />
                                                ) : (
                                                    <Circle
                                                        size={15}
                                                        style={{
                                                            color:
                                                                "var(--text-muted)"
                                                        }}
                                                    />
                                                )}

                                                <span
                                                    style={{
                                                        fontWeight: 500
                                                    }}
                                                >
                                                    {task.title}
                                                </span>

                                            </div>

                                        </td>


                                        <td>

                                            <span
                                                className={
                                                    task.status === "Completed"
                                                        ? "badge badge-success"
                                                        : task.status === "In Progress"
                                                            ? "badge badge-neutral"
                                                            : "badge badge-warning"
                                                }
                                            >
                                                {task.status}
                                            </span>

                                        </td>


                                        <td>

                                            <span
                                                style={{
                                                    fontSize: "10px",
                                                    fontWeight: 600,
                                                    color:
                                                        task.priority === "High"
                                                            ? "var(--danger)"
                                                            : "var(--text-secondary)"
                                                }}
                                            >
                                                {task.priority}
                                            </span>

                                        </td>


                                        <td>

                                            <div
                                                className="user-avatar"
                                                style={{
                                                    width: "25px",
                                                    height: "25px",
                                                    fontSize: "9px"
                                                }}
                                            >
                                                {task.assignee}
                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>


                {/* Right column */}

                <div
                    style={{
                        display: "grid",
                        gap: "20px",
                        alignContent: "start"
                    }}
                >

                    {/* Members */}

                    <div className="card">

                        <div className="card-header">

                            <h3>Members</h3>

                            <Users
                                size={17}
                                style={{
                                    color:
                                        "var(--text-muted)"
                                }}
                            />

                        </div>


                        <div className="card-body">

                            {[
                                ["Alex Morgan", "Administrator", "AM"],
                                ["Rahul Sharma", "Developer", "RS"],
                                ["Priya Singh", "Developer", "PS"]
                            ].map(([name, role, initials]) => (

                                <div
                                    key={name}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "9px",
                                        marginBottom: "15px"
                                    }}
                                >

                                    <div
                                        className="user-avatar"
                                        style={{
                                            width: "30px",
                                            height: "30px",
                                            fontSize: "9px"
                                        }}
                                    >
                                        {initials}
                                    </div>

                                    <div>

                                        <strong
                                            style={{
                                                display: "block",
                                                fontSize: "11px"
                                            }}
                                        >
                                            {name}
                                        </strong>

                                        <span
                                            style={{
                                                fontSize: "9px",
                                                color:
                                                    "var(--text-muted)"
                                            }}
                                        >
                                            {role}
                                        </span>

                                    </div>

                                </div>

                            ))}


                            <button
                                className="btn btn-secondary"
                                style={{
                                    width: "100%",
                                    height: "33px",
                                    marginTop: "2px"
                                }}
                            >
                                <Plus size={13} />
                                Add member
                            </button>

                        </div>

                    </div>


                    {/* Activity */}

                    <div className="card">

                        <div className="card-header">

                            <h3>Activity</h3>

                            <Activity
                                size={17}
                                style={{
                                    color:
                                        "var(--text-muted)"
                                }}
                            />

                        </div>


                        <div className="card-body">

                            {activities.map((item, index) => (

                                <div
                                    key={index}
                                    style={{
                                        display: "flex",
                                        gap: "10px",
                                        paddingBottom:
                                            index === activities.length - 1
                                                ? 0
                                                : "15px",
                                        marginBottom:
                                            index === activities.length - 1
                                                ? 0
                                                : "15px",
                                        borderBottom:
                                            index === activities.length - 1
                                                ? "none"
                                                : "1px solid var(--border)"
                                    }}
                                >

                                    <div
                                        style={{
                                            width: "7px",
                                            height: "7px",
                                            flexShrink: 0,
                                            marginTop: "5px",
                                            borderRadius: "50%",
                                            background:
                                                "var(--primary)"
                                        }}
                                    />

                                    <div>

                                        <strong
                                            style={{
                                                display: "block",
                                                fontSize: "10px"
                                            }}
                                        >
                                            {item.action}
                                        </strong>

                                        <p
                                            style={{
                                                margin: "4px 0",
                                                fontSize: "10px",
                                                lineHeight: 1.45,
                                                color:
                                                    "var(--text-secondary)"
                                            }}
                                        >
                                            {item.description}
                                        </p>

                                        <span
                                            style={{
                                                fontSize: "9px",
                                                color:
                                                    "var(--text-muted)"
                                            }}
                                        >
                                            {item.time}
                                        </span>

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>


                    {/* Deadline */}

                    <div className="card">

                        <div className="card-body">

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px"
                                }}
                            >

                                <CalendarDays
                                    size={18}
                                    style={{
                                        color:
                                            "var(--primary)"
                                    }}
                                />

                                <div>

                                    <span
                                        style={{
                                            display: "block",
                                            fontSize: "9px",
                                            color:
                                                "var(--text-muted)"
                                        }}
                                    >
                                        PROJECT DEADLINE
                                    </span>

                                    <strong
                                        style={{
                                            display: "block",
                                            marginTop: "3px",
                                            fontSize: "12px"
                                        }}
                                    >
                                        October 15, 2026
                                    </strong>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default ProjectDetails;