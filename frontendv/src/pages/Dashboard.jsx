import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, ListTodo, CheckCircle2, HeartPulse, ArrowUpRight } from "lucide-react";
import { getProjects } from "../services/projectService";
import { getTasks } from "../services/taskService";
import { getActivities } from "../services/activityService";

function Dashboard() {
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        Promise.all([getProjects(), getTasks(), getActivities()])
            .then(([p, t, a]) => {
                if (!active) return;
                setProjects(Array.isArray(p) ? p : p.projects || []);
                setTasks(Array.isArray(t) ? t : t.tasks || []);
                const activityList = Array.isArray(a) ? a : a.activities || [];
                setActivities(
                    [...activityList].sort(
                        (x, y) => new Date(y.created_at || 0) - new Date(x.created_at || 0)
                    )
                );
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

    const completed = useMemo(
        () => tasks.filter((t) => ["completed", "done"].includes(String(t.status).toLowerCase())).length,
        [tasks]
    );

    const stats = [
        { label: "Total Projects", value: loading ? "—" : projects.length, meta: "Projects in workspace", icon: FolderKanban },
        { label: "Open Tasks", value: loading ? "—" : tasks.length - completed, meta: "Tasks still open", icon: ListTodo },
        { label: "Completed Tasks", value: loading ? "—" : completed, meta: "Completed tasks", icon: CheckCircle2 },
        { label: "System Status", value: loading ? "Checking..." : error ? "Degraded" : "Available", meta: error ? "API check failed" : "Application services responding", icon: HeartPulse }
    ];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Overview</h1>
                    <p>Monitor your projects, tasks and system health.</p>
                </div>
                <Link className="btn btn-primary" to="/projects">
                    Manage Projects <ArrowUpRight size={14} />
                </Link>
            </div>

            {error && <div className="alert-banner alert-error">{error}</div>}

            <div className="stats-grid">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div className="card stat-card" key={stat.label}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span className="stat-label">{stat.label}</span>
                                <Icon size={18} style={{ color: "var(--primary)" }} />
                            </div>
                            <div className="stat-value">{stat.value}</div>
                            <div className="stat-meta">{stat.meta}</div>
                        </div>
                    );
                })}
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <div className="card-header">
                        <h3>Recent Projects</h3>
                        <Link className="btn btn-secondary btn-sm" to="/projects">
                            View all <ArrowUpRight size={13} />
                        </Link>
                    </div>
                    <div className="table-wrapper">
                        {loading ? (
                            <div style={{ padding: 20, fontSize: 12, color: "var(--text-muted)" }}>Loading projects...</div>
                        ) : projects.length === 0 ? (
                            <div className="empty-state">
                                <FolderKanban size={24} />
                                <h3>No projects yet</h3>
                                <p>Create your first project to start tracking tasks.</p>
                            </div>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Project</th>
                                        <th>Tasks</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {projects.slice(0, 5).map((p) => {
                                        const projectTasks = tasks.filter((t) => Number(t.project_id) === Number(p.id));
                                        const projectCompleted = projectTasks.filter((t) =>
                                            ["completed", "done"].includes(String(t.status).toLowerCase())
                                        ).length;
                                        const isDone = projectTasks.length > 0 && projectCompleted === projectTasks.length;

                                        return (
                                            <tr key={p.id}>
                                                <td>
                                                    <Link
                                                        to={`/projects/${p.id}`}
                                                        style={{
                                                            display: "inline-flex",
                                                            alignItems: "center",
                                                            gap: 10,
                                                            color: "var(--text)",
                                                            textDecoration: "none",
                                                            fontWeight: 600
                                                        }}
                                                    >
                                                        <FolderKanban size={15} style={{ color: "var(--primary)" }} />
                                                        <span>{p.name}</span>
                                                    </Link>
                                                </td>
                                                <td>{projectTasks.length}</td>
                                                <td>
                                                    <span className={isDone ? "badge badge-neutral" : "badge badge-success"}>
                                                        {isDone ? "Completed" : "Active"}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3>Recent Activity</h3>
                        <Link className="btn btn-secondary btn-sm" to="/activity">
                            View all <ArrowUpRight size={13} />
                        </Link>
                    </div>
                    <div className="card-body">
                        {loading ? (
                            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Loading activity...</span>
                        ) : activities.length === 0 ? (
                            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>No activity yet.</span>
                        ) : (
                            activities.slice(0, 5).map((a, index) => (
                                <div
                                    key={a.id}
                                    style={{
                                        padding: "10px 0",
                                        borderBottom: index === Math.min(activities.length, 5) - 1 ? "none" : "1px solid var(--border)"
                                    }}
                                >
                                    <strong style={{ fontSize: 12 }}>{String(a.action || "Activity").replaceAll("_", " ")}</strong>
                                    <p style={{ margin: "4px 0 0", fontSize: 11, color: "var(--text-secondary)" }}>
                                        {a.description || "Activity recorded."}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
