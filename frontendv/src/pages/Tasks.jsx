import {
    CheckCircle2,
    Circle,
    Clock3,
    Plus,
    Search,
    SlidersHorizontal,
    CalendarDays,
    MoreHorizontal,
    ArrowUpRight
} from "lucide-react";

function Tasks() {
    const tasks = [
        {
            id: 1,
            title: "Configure Kubernetes health probes",
            project: "Self-Healing PMS",
            priority: "High",
            status: "Completed",
            due: "Sep 10",
            assignee: "AM"
        },
        {
            id: 2,
            title: "Create Docker images for services",
            project: "Self-Healing PMS",
            priority: "High",
            status: "In Progress",
            due: "Sep 11",
            assignee: "AM"
        },
        {
            id: 3,
            title: "Configure Prometheus monitoring",
            project: "Monitoring Stack",
            priority: "Medium",
            status: "In Progress",
            due: "Sep 12",
            assignee: "RK"
        },
        {
            id: 4,
            title: "Create EKS infrastructure",
            project: "Infrastructure Automation",
            priority: "High",
            status: "To Do",
            due: "Sep 14",
            assignee: "AM"
        },
        {
            id: 5,
            title: "Configure Argo CD deployment",
            project: "Infrastructure Automation",
            priority: "Medium",
            status: "To Do",
            due: "Sep 16",
            assignee: "PS"
        },
        {
            id: 6,
            title: "Add Trivy container scanning",
            project: "Security Pipeline",
            priority: "High",
            status: "In Progress",
            due: "Sep 17",
            assignee: "PS"
        },
        {
            id: 7,
            title: "Configure GitHub Actions workflow",
            project: "Security Pipeline",
            priority: "Medium",
            status: "Completed",
            due: "Sep 8",
            assignee: "AM"
        },
        {
            id: 8,
            title: "Create self-healing test scenarios",
            project: "Self-Healing PMS",
            priority: "Medium",
            status: "To Do",
            due: "Sep 20",
            assignee: "RK"
        }
    ];

    const statusIcon = (status) => {
        if (status === "Completed") {
            return (
                <CheckCircle2
                    size={16}
                    style={{ color: "var(--success)" }}
                />
            );
        }

        if (status === "In Progress") {
            return (
                <Clock3
                    size={16}
                    style={{ color: "var(--primary)" }}
                />
            );
        }

        return (
            <Circle
                size={16}
                style={{ color: "var(--text-muted)" }}
            />
        );
    };

    const statusClass = (status) => {
        if (status === "Completed") {
            return "badge badge-success";
        }

        if (status === "In Progress") {
            return "badge badge-neutral";
        }

        return "badge badge-warning";
    };

    return (
        <div>

            {/* Header */}

            <div className="page-header">

                <div>
                    <h1>My Tasks</h1>

                    <p>
                        Track your assigned work and keep projects moving.
                    </p>
                </div>

                <button className="btn btn-primary">
                    <Plus size={16} />
                    New Task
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
                        Total Tasks
                    </div>

                    <div className="stat-value">
                        24
                    </div>

                    <div className="stat-meta">
                        Assigned to you
                    </div>

                </div>


                <div className="card stat-card">

                    <div className="stat-label">
                        In Progress
                    </div>

                    <div className="stat-value">
                        7
                    </div>

                    <div className="stat-meta">
                        Currently being worked on
                    </div>

                </div>


                <div className="card stat-card">

                    <div className="stat-label">
                        Completed
                    </div>

                    <div className="stat-value">
                        14
                    </div>

                    <div className="stat-meta">
                        58% of assigned tasks
                    </div>

                </div>

            </div>


            {/* Task panel */}

            <div className="card">

                {/* Toolbar */}

                <div
                    style={{
                        padding: "14px 16px",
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
                            placeholder="Search tasks..."
                            style={{
                                width: "100%",
                                border: "none",
                                outline: "none",
                                background: "transparent",
                                fontSize: "12px"
                            }}
                        />

                    </div>


                    <div
                        style={{
                            display: "flex",
                            gap: "8px"
                        }}
                    >

                        <button
                            className="btn btn-secondary"
                            style={{
                                height: "34px"
                            }}
                        >
                            <SlidersHorizontal size={14} />
                            Filter
                        </button>

                        <button
                            className="btn btn-secondary"
                            style={{
                                height: "34px"
                            }}
                        >
                            Sort
                        </button>

                    </div>

                </div>


                {/* Table */}

                <div className="table-wrapper">

                    <table>

                        <thead>

                            <tr>
                                <th>Task</th>
                                <th>Project</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>Assignee</th>
                                <th></th>
                            </tr>

                        </thead>


                        <tbody>

                            {tasks.map((task) => (

                                <tr key={task.id}>

                                    {/* Task */}

                                    <td>

                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "9px"
                                            }}
                                        >

                                            {statusIcon(task.status)}

                                            <div>

                                                <div
                                                    style={{
                                                        fontWeight: 600,
                                                        fontSize: "11px"
                                                    }}
                                                >
                                                    {task.title}
                                                </div>

                                            </div>

                                        </div>

                                    </td>


                                    {/* Project */}

                                    <td>

                                        <span
                                            style={{
                                                fontSize: "10px",
                                                color:
                                                    "var(--text-secondary)"
                                            }}
                                        >
                                            {task.project}
                                        </span>

                                    </td>


                                    {/* Priority */}

                                    <td>

                                        <span
                                            style={{
                                                fontSize: "10px",
                                                fontWeight: 600,
                                                color:
                                                    task.priority === "High"
                                                        ? "var(--danger)"
                                                        : task.priority === "Medium"
                                                            ? "var(--warning)"
                                                            : "var(--text-secondary)"
                                            }}
                                        >
                                            {task.priority}
                                        </span>

                                    </td>


                                    {/* Status */}

                                    <td>

                                        <span
                                            className={statusClass(task.status)}
                                        >
                                            {task.status}
                                        </span>

                                    </td>


                                    {/* Due */}

                                    <td>

                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "5px",
                                                fontSize: "10px",
                                                color:
                                                    "var(--text-secondary)"
                                            }}
                                        >

                                            <CalendarDays size={12} />

                                            {task.due}

                                        </div>

                                    </td>


                                    {/* Assignee */}

                                    <td>

                                        <div
                                            className="user-avatar"
                                            style={{
                                                width: "26px",
                                                height: "26px",
                                                fontSize: "9px"
                                            }}
                                        >
                                            {task.assignee}
                                        </div>

                                    </td>


                                    {/* Actions */}

                                    <td>

                                        <button
                                            className="icon-button"
                                            style={{
                                                width: "30px",
                                                height: "30px"
                                            }}
                                        >
                                            <MoreHorizontal size={16} />
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>


                {/* Footer */}

                <div
                    style={{
                        padding: "13px 16px",
                        borderTop: "1px solid var(--border)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between"
                    }}
                >

                    <span
                        style={{
                            fontSize: "10px",
                            color: "var(--text-muted)"
                        }}
                    >
                        Showing 8 of 24 tasks
                    </span>


                    <button
                        className="btn btn-secondary"
                        style={{
                            height: "30px",
                            fontSize: "10px"
                        }}
                    >
                        View all tasks
                        <ArrowUpRight size={12} />
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Tasks;