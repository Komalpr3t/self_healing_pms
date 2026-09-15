import {
    FolderKanban,
    Plus,
    Search,
    MoreHorizontal,
    Users,
    CheckCircle2,
    Clock3,
    ArrowUpRight
} from "lucide-react";

function Projects() {
    const projects = [
        {
            id: 1,
            name: "Self-Healing PMS",
            description:
                "Core project management platform with automated infrastructure recovery.",
            status: "Active",
            completed: 18,
            total: 24,
            owner: "Alex Morgan",
            updated: "12 minutes ago"
        },
        {
            id: 2,
            name: "Infrastructure Automation",
            description:
                "Terraform and Kubernetes infrastructure for application deployment.",
            status: "Active",
            completed: 11,
            total: 16,
            owner: "Alex Morgan",
            updated: "1 hour ago"
        },
        {
            id: 3,
            name: "Monitoring Stack",
            description:
                "Application and infrastructure observability using Prometheus and Grafana.",
            status: "Active",
            completed: 8,
            total: 12,
            owner: "Alex Morgan",
            updated: "3 hours ago"
        },
        {
            id: 4,
            name: "Security Pipeline",
            description:
                "Automated source and container security checks within the CI pipeline.",
            status: "Planning",
            completed: 6,
            total: 9,
            owner: "Alex Morgan",
            updated: "Yesterday"
        },
        {
            id: 5,
            name: "API Documentation",
            description:
                "Documentation and testing resources for the project microservices.",
            status: "Completed",
            completed: 14,
            total: 14,
            owner: "Alex Morgan",
            updated: "2 days ago"
        },
        {
            id: 6,
            name: "Cloud Migration",
            description:
                "Migration of the application environment to AWS infrastructure.",
            status: "Planning",
            completed: 3,
            total: 15,
            owner: "Alex Morgan",
            updated: "4 days ago"
        }
    ];

    return (
        <div>

            {/* Header */}

            <div className="page-header">

                <div>
                    <h1>Projects</h1>

                    <p>
                        Manage projects, track progress and collaborate with your team.
                    </p>
                </div>

                <button className="btn btn-primary">
                    <Plus size={16} />
                    New Project
                </button>

            </div>


            {/* Toolbar */}

            <div
                className="card"
                style={{
                    marginBottom: "20px",
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px"
                }}
            >

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flex: 1,
                        maxWidth: "420px",
                        color: "var(--text-muted)"
                    }}
                >

                    <Search size={17} />

                    <input
                        type="text"
                        placeholder="Search projects..."
                        style={{
                            width: "100%",
                            border: "none",
                            outline: "none",
                            background: "transparent",
                            fontSize: "12px",
                            color: "var(--text)"
                        }}
                    />

                </div>


                <select
                    style={{
                        height: "36px",
                        padding: "0 30px 0 11px",
                        border: "1px solid var(--border-dark)",
                        borderRadius: "7px",
                        background: "white",
                        color: "var(--text-secondary)",
                        fontSize: "11px",
                        outline: "none"
                    }}
                >
                    <option>All projects</option>
                    <option>Active</option>
                    <option>Planning</option>
                    <option>Completed</option>
                </select>

            </div>


            {/* Project Grid */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(auto-fill, minmax(300px, 1fr))",
                    gap: "18px"
                }}
            >

                {projects.map((project) => {

                    const percentage = Math.round(
                        (project.completed / project.total) * 100
                    );

                    return (
                        <div
                            className="card"
                            key={project.id}
                            style={{
                                padding: "20px",
                                transition:
                                    "transform 0.15s ease, box-shadow 0.15s ease"
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform =
                                    "translateY(-2px)";
                                e.currentTarget.style.boxShadow =
                                    "var(--shadow-md)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform =
                                    "translateY(0)";
                                e.currentTarget.style.boxShadow =
                                    "var(--shadow-sm)";
                            }}
                        >

                            {/* Card top */}

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "flex-start"
                                }}
                            >

                                <div
                                    style={{
                                        width: "38px",
                                        height: "38px",
                                        borderRadius: "9px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        background:
                                            "var(--primary-soft)",
                                        color: "var(--primary)"
                                    }}
                                >
                                    <FolderKanban size={18} />
                                </div>


                                <button
                                    className="icon-button"
                                    style={{
                                        width: "30px",
                                        height: "30px"
                                    }}
                                >
                                    <MoreHorizontal size={17} />
                                </button>

                            </div>


                            {/* Project information */}

                            <div style={{ marginTop: "17px" }}>

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px"
                                    }}
                                >

                                    <h3
                                        style={{
                                            margin: 0,
                                            fontSize: "14px",
                                            fontWeight: 650
                                        }}
                                    >
                                        {project.name}
                                    </h3>

                                    <span
                                        className={
                                            project.status === "Active"
                                                ? "badge badge-success"
                                                : project.status === "Planning"
                                                    ? "badge badge-warning"
                                                    : "badge badge-neutral"
                                        }
                                    >
                                        {project.status}
                                    </span>

                                </div>


                                <p
                                    style={{
                                        margin: "8px 0 0",
                                        minHeight: "36px",
                                        fontSize: "11px",
                                        lineHeight: 1.55,
                                        color: "var(--text-secondary)"
                                    }}
                                >
                                    {project.description}
                                </p>

                            </div>


                            {/* Progress */}

                            <div style={{ marginTop: "20px" }}>

                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        marginBottom: "7px"
                                    }}
                                >

                                    <span
                                        style={{
                                            fontSize: "10px",
                                            color: "var(--text-secondary)"
                                        }}
                                    >
                                        Task progress
                                    </span>

                                    <strong
                                        style={{
                                            fontSize: "10px"
                                        }}
                                    >
                                        {percentage}%
                                    </strong>

                                </div>


                                <div
                                    style={{
                                        height: "6px",
                                        background: "#eef0f3",
                                        borderRadius: "10px",
                                        overflow: "hidden"
                                    }}
                                >

                                    <div
                                        style={{
                                            width: `${percentage}%`,
                                            height: "100%",
                                            background:
                                                "var(--primary)",
                                            borderRadius: "10px"
                                        }}
                                    />

                                </div>

                            </div>


                            {/* Metadata */}

                            <div
                                style={{
                                    marginTop: "19px",
                                    paddingTop: "14px",
                                    borderTop:
                                        "1px solid var(--border)",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center"
                                }}
                            >

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "6px"
                                    }}
                                >
                                    <CheckCircle2
                                        size={13}
                                        style={{
                                            color:
                                                "var(--text-muted)"
                                        }}
                                    />

                                    <span
                                        style={{
                                            fontSize: "10px",
                                            color:
                                                "var(--text-secondary)"
                                        }}
                                    >
                                        {project.completed} / {project.total} tasks
                                    </span>
                                </div>


                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "5px"
                                    }}
                                >
                                    <Clock3
                                        size={12}
                                        style={{
                                            color:
                                                "var(--text-muted)"
                                        }}
                                    />

                                    <span
                                        style={{
                                            fontSize: "9px",
                                            color:
                                                "var(--text-muted)"
                                        }}
                                    >
                                        {project.updated}
                                    </span>
                                </div>

                            </div>


                            {/* Owner */}

                            <div
                                style={{
                                    marginTop: "13px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between"
                                }}
                            >

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "7px"
                                    }}
                                >

                                    <div
                                        className="user-avatar"
                                        style={{
                                            width: "24px",
                                            height: "24px",
                                            fontSize: "9px"
                                        }}
                                    >
                                        A
                                    </div>

                                    <span
                                        style={{
                                            fontSize: "10px",
                                            color:
                                                "var(--text-secondary)"
                                        }}
                                    >
                                        {project.owner}
                                    </span>

                                </div>


                                <button
                                    className="btn btn-secondary"
                                    style={{
                                        height: "28px",
                                        padding: "0 9px",
                                        fontSize: "10px"
                                    }}
                                >
                                    Open
                                    <ArrowUpRight size={12} />
                                </button>

                            </div>

                        </div>
                    );
                })}

            </div>

        </div>
    );
}

export default Projects;