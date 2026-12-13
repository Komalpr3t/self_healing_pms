import { useCallback, useEffect, useMemo, useState } from "react";
import {
    FolderKanban,
    Plus,
    Search,
    Pencil,
    ArrowUpRight,
    X,
    Trash2
} from "lucide-react";
import { Link } from "react-router-dom";
import {
    getProjects,
    createProject,
    updateProject,
    deleteProject
} from "../services/projectService";
import { getTasks } from "../services/taskService";
import { getCurrentUser } from "../services/authService";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All projects");
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: "", description: "" });
    const [editingProject, setEditingProject] = useState(null);
    const [editForm, setEditForm] = useState({ name: "", description: "" });
    const [deletingProject, setDeletingProject] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const reload = useCallback(async () => {
        try {
            setError("");
            const [projectData, taskData] = await Promise.all([
                getProjects(),
                getTasks()
            ]);
            setProjects(Array.isArray(projectData) ? projectData : projectData.projects || []);
            setTasks(Array.isArray(taskData) ? taskData : taskData.tasks || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        Promise.all([getProjects(), getTasks()])
            .then(([projectData, taskData]) => {
                if (!active) return;
                setProjects(Array.isArray(projectData) ? projectData : projectData.projects || []);
                setTasks(Array.isArray(taskData) ? taskData : taskData.tasks || []);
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

    const rows = useMemo(() => {
        return projects
            .map((p) => {
                const projectTasks = tasks.filter((t) => Number(t.project_id) === Number(p.id));
                const completed = projectTasks.filter((t) =>
                    ["completed", "done"].includes(String(t.status).toLowerCase())
                ).length;

                return {
                    ...p,
                    status: projectTasks.length && completed === projectTasks.length ? "Completed" : "Active",
                    completed,
                    total: projectTasks.length
                };
            })
            .filter((p) => {
                const q = search.toLowerCase();
                const matchesSearch =
                    p.name?.toLowerCase().includes(q) ||
                    p.description?.toLowerCase().includes(q);
                const matchesStatus =
                    status === "All projects" || p.status === status;
                return matchesSearch && matchesStatus;
            });
    }, [projects, tasks, search, status]);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return;

        try {
            setSubmitting(true);
            const user = getCurrentUser();
            await createProject({
                name: form.name.trim(),
                description: form.description.trim(),
                created_by: user?.id || 1
            });
            setForm({ name: "", description: "" });
            setShowForm(false);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const openEditModal = (project) => {
        setEditingProject(project);
        setEditForm({
            name: project.name || "",
            description: project.description || ""
        });
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        if (!editingProject || !editForm.name.trim()) return;

        try {
            setSubmitting(true);
            await updateProject(editingProject.id, {
                name: editForm.name.trim(),
                description: editForm.description.trim(),
                created_by: editingProject.created_by
            });
            setEditingProject(null);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingProject) return;

        try {
            setSubmitting(true);
            await deleteProject(deletingProject.id);
            setDeletingProject(null);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Projects</h1>
                    <p>Manage projects, track progress and collaborate with your team.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
                    {showForm ? <X size={16} /> : <Plus size={16} />}
                    {showForm ? "Close" : "New Project"}
                </button>
            </div>

            {showForm && (
                <form className="card" onSubmit={handleCreate} style={{ marginBottom: 20, padding: 20 }}>
                    <h3 style={{ margin: "0 0 14px", fontSize: 14 }}>Create New Project</h3>
                    <div style={{ display: "grid", gap: 12 }}>
                        <div>
                            <label className="form-label" htmlFor="new-project-name">Project Name</label>
                            <input
                                id="new-project-name"
                                className="form-input"
                                placeholder="e.g. Cloud Migration"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="form-label" htmlFor="new-project-desc">Description</label>
                            <textarea
                                id="new-project-desc"
                                className="form-textarea"
                                placeholder="Briefly describe the project goals..."
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                rows="3"
                            />
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>
                            <button className="btn btn-primary" type="submit" disabled={submitting}>
                                {submitting ? "Creating..." : "Create Project"}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {error && <div className="alert-banner alert-error">{error}</div>}

            <div className="card" style={{ marginBottom: 20, padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 200, color: "var(--text-muted)" }}>
                    <Search size={17} />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        type="text"
                        placeholder="Search projects..."
                        style={{ width: "100%", border: "none", outline: "none", background: "transparent", fontSize: 12, color: "var(--text)" }}
                    />
                </div>
                <select
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    style={{ width: "auto", minWidth: 150, height: 34 }}
                >
                    <option>All projects</option>
                    <option>Active</option>
                    <option>Completed</option>
                </select>
            </div>

            {loading ? (
                <div className="card" style={{ padding: 24, fontSize: 12, color: "var(--text-muted)" }}>Loading projects...</div>
            ) : rows.length === 0 ? (
                <div className="card empty-state">
                    <FolderKanban size={28} />
                    <h3>No projects found</h3>
                    <p>{search || status !== "All projects" ? "Try adjusting your search or filter." : "Click New Project to create one."}</p>
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18 }}>
                    {rows.map((project) => {
                        const percentage = project.total ? Math.round((project.completed / project.total) * 100) : 0;
                        return (
                            <div className="card" key={project.id} style={{ padding: 20 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                    <div style={{ width: 38, height: 38, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--primary-soft)", color: "var(--primary)" }}>
                                        <FolderKanban size={18} />
                                    </div>
                                    <button
                                        type="button"
                                        className="icon-button"
                                        onClick={() => openEditModal(project)}
                                        title="Edit project"
                                    >
                                        <Pencil size={15} />
                                    </button>
                                </div>

                                <div style={{ marginTop: 17 }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                                        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 650 }}>{project.name}</h3>
                                        <span className={project.status === "Completed" ? "badge badge-neutral" : "badge badge-success"}>{project.status}</span>
                                    </div>
                                    <p style={{ margin: "8px 0 0", minHeight: 36, fontSize: 12, lineHeight: 1.55, color: "var(--text-secondary)" }}>
                                        {project.description || "No description provided."}
                                    </p>

                                    <div style={{ marginTop: 18 }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>
                                            <span>Progress</span><span>{percentage}%</span>
                                        </div>
                                        <div style={{ height: 6, background: "var(--border)", borderRadius: 10 }}>
                                            <div style={{ width: `${percentage}%`, height: "100%", background: "var(--primary)", borderRadius: 10 }} />
                                        </div>
                                    </div>

                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18 }}>
                                        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{project.total} tasks</span>
                                        <div style={{ display: "flex", gap: 6 }}>
                                            <button
                                                type="button"
                                                className="btn btn-danger-outline btn-sm"
                                                onClick={() => setDeletingProject(project)}
                                            >
                                                <Trash2 size={12} /> Delete
                                            </button>
                                            <Link className="btn btn-secondary btn-sm" to={`/projects/${project.id}`}>
                                                Open <ArrowUpRight size={12} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {editingProject && (
                <div className="modal-backdrop" onClick={() => setEditingProject(null)}>
                    <form className="modal" onSubmit={handleSaveEdit} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Edit Project</h3>
                            <button type="button" className="icon-button" onClick={() => setEditingProject(null)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div>
                                <label className="form-label" htmlFor="edit-project-name">Project Name</label>
                                <input
                                    id="edit-project-name"
                                    className="form-input"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="edit-project-desc">Description</label>
                                <textarea
                                    id="edit-project-desc"
                                    className="form-textarea"
                                    rows="3"
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={() => setEditingProject(null)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={submitting}>
                                {submitting ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {deletingProject && (
                <div className="modal-backdrop" onClick={() => setDeletingProject(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Delete Project</h3>
                            <button type="button" className="icon-button" onClick={() => setDeletingProject(null)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: "var(--text-secondary)" }}>
                                Are you sure you want to delete <strong>{deletingProject.name}</strong>? All tasks and activities linked to this project will also be permanently removed.
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={() => setDeletingProject(null)}>
                                Cancel
                            </button>
                            <button type="button" className="btn btn-danger" onClick={handleConfirmDelete} disabled={submitting}>
                                {submitting ? "Deleting..." : "Delete Project"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Projects;
