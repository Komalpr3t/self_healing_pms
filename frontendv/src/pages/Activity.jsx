import { useEffect, useMemo, useState } from "react";
import {
    Activity as ActivityIcon,
    CheckCircle2,
    CircleUserRound,
    FolderKanban,
    Bell,
    ShieldCheck,
    Search
} from "lucide-react";
import { getActivities } from "../services/activityService";
import { getProjects } from "../services/projectService";

function Activity() {
    const [activities, setActivities] = useState([]);
    const [projects, setProjects] = useState([]);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        Promise.all([getActivities(), getProjects()])
            .then(([a, p]) => {
                if (!active) return;
                const activityList = Array.isArray(a) ? a : a.activities || [];
                setActivities(
                    [...activityList].sort(
                        (x, y) => new Date(y.created_at || 0) - new Date(x.created_at || 0)
                    )
                );
                setProjects(Array.isArray(p) ? p : p.projects || []);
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

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return activities.filter((a) => {
            const action = String(a.action || "");
            const text = `${action} ${a.description || ""}`.toLowerCase();
            const matchesSearch = text.includes(q);
            const matchesType =
                typeFilter === "all" ||
                (typeFilter === "task" && action.toUpperCase().includes("TASK")) ||
                (typeFilter === "project" && action.toUpperCase().includes("PROJECT"));
            return matchesSearch && matchesType;
        });
    }, [activities, search, typeFilter]);

    const iconFor = (action) => {
        const a = String(action || "").toLowerCase();
        if (a.includes("task_created")) return <ActivityIcon size={16} />;
        if (a.includes("task")) return <CheckCircle2 size={16} />;
        if (a.includes("notification")) return <Bell size={16} />;
        if (a.includes("project")) return <FolderKanban size={16} />;
        if (a.includes("member")) return <CircleUserRound size={16} />;
        return <ShieldCheck size={16} />;
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Activity</h1>
                    <p>Track changes and events across your projects.</p>
                </div>
                <select
                    className="form-select"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    style={{ width: "auto", minWidth: 160 }}
                >
                    <option value="all">All events</option>
                    <option value="task">Task events</option>
                    <option value="project">Project events</option>
                </select>
            </div>

            {error && <div className="alert-banner alert-error">{error}</div>}

            <div className="stats-grid-3">
                <div className="card stat-card">
                    <div className="stat-label">Total Events</div>
                    <div className="stat-value">{loading ? "—" : activities.length}</div>
                    <div className="stat-meta">Recorded by the service</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-label">Task Events</div>
                    <div className="stat-value">{loading ? "—" : activities.filter((a) => String(a.action).toUpperCase().includes("TASK")).length}</div>
                    <div className="stat-meta">Task-related activity</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-label">Project Events</div>
                    <div className="stat-value">{loading ? "—" : activities.filter((a) => String(a.action).toUpperCase().includes("PROJECT")).length}</div>
                    <div className="stat-meta">Project-related activity</div>
                </div>
            </div>

            <div className="card">
                <div style={{ padding: "12px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 9, color: "var(--text-muted)" }}>
                    <Search size={16} />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search activity..."
                        style={{ width: "100%", border: "none", outline: "none", background: "transparent", fontSize: 12, color: "var(--text)" }}
                    />
                </div>
                <div className="card-body">
                    {loading ? (
                        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Loading activity...</div>
                    ) : filtered.length === 0 ? (
                        <div className="empty-state">
                            <h3>No activity found</h3>
                            <p>{search || typeFilter !== "all" ? "Try adjusting your search or filter." : "No activity recorded yet."}</p>
                        </div>
                    ) : (
                        <div style={{ maxWidth: 850 }}>
                            {filtered.map((a, index) => (
                                <div key={a.id} style={{ display: "flex", gap: 15, position: "relative", paddingBottom: index === filtered.length - 1 ? 0 : 24 }}>
                                    {index !== filtered.length - 1 && (
                                        <div style={{ position: "absolute", left: 16, top: 34, bottom: 0, width: 1, background: "var(--border)" }} />
                                    )}
                                    <div style={{ width: 34, height: 34, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--primary-soft)", color: "var(--primary)", flexShrink: 0 }}>
                                        {iconFor(a.action)}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <strong style={{ display: "block", fontSize: 12 }}>
                                            {String(a.action || "Activity").replaceAll("_", " ")}
                                        </strong>
                                        <p style={{ margin: "5px 0", fontSize: 12, lineHeight: 1.5, color: "var(--text-secondary)" }}>
                                            {a.description || "Activity recorded."}
                                        </p>
                                        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                                            {projects.find((p) => Number(p.id) === Number(a.project_id))?.name || (a.project_id ? `Project #${a.project_id}` : "System")} · {a.created_at ? new Date(a.created_at).toLocaleString() : "Unknown time"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Activity;
