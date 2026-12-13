import { useCallback, useEffect, useState } from "react";
import {
    ArrowLeft,
    Pencil,
    CheckCircle2,
    Clock3,
    Circle,
    Plus,
    CalendarDays,
    Trash2,
    X
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProject, updateProject, deleteProject } from "../services/projectService";
import { getTasksByProject, createTask, updateTask, deleteTask } from "../services/taskService";
import { getProjectActivities } from "../services/activityService";
import { getCurrentUser } from "../services/authService";

const statusLabel = (v) => {
    const x = String(v || "todo").toLowerCase();
    if (["completed", "done"].includes(x)) return "Completed";
    if (["in-progress", "in_progress", "in progress"].includes(x)) return "In Progress";
    return "To Do";
};

const normalizeStatus = (v) => {
    const x = String(v || "todo").toLowerCase();
    if (["completed", "done"].includes(x)) return "completed";
    if (["in-progress", "in_progress", "in progress"].includes(x)) return "in-progress";
    return "todo";
};

const statusBadgeClass = (v) => {
    const s = statusLabel(v);
    if (s === "Completed") return "badge badge-success";
    if (s === "In Progress") return "badge badge-warning";
    return "badge badge-neutral";
};

const priorityBadgeClass = (p) => {
    const x = String(p || "medium").toLowerCase();
    if (x === "high") return "badge badge-danger";
    if (x === "medium") return "badge badge-warning";
    return "badge badge-neutral";
};

function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showTaskForm, setShowTaskForm] = useState(false);
    const [form, setForm] = useState({ title: "", description: "", priority: "medium", status: "todo" });

    const [editingProject, setEditingProject] = useState(false);
    const [projectForm, setProjectForm] = useState({ name: "", description: "" });
    const [deletingProject, setDeletingProject] = useState(false);

    const [editingTask, setEditingTask] = useState(null);
    const [taskEditForm, setTaskEditForm] = useState({ title: "", description: "", priority: "medium", status: "todo" });
    const [deletingTask, setDeletingTask] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const reload = useCallback(async () => {
        try {
            setError("");
            const [p, t, a] = await Promise.all([
                getProject(id),
                getTasksByProject(id),
                getProjectActivities(id)
            ]);
            setProject(p.project || p);
            setTasks(Array.isArray(t) ? t : t.tasks || []);
            const activityList = Array.isArray(a) ? a : a.activities || [];
            setActivities([...activityList].sort((x, y) => new Date(y.created_at || 0) - new Date(x.created_at || 0)));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        let active = true;

        Promise.all([
            getProject(id),
            getTasksByProject(id),
            getProjectActivities(id)
        ])
            .then(([p, t, a]) => {
                if (!active) return;
                setProject(p.project || p);
                setTasks(Array.isArray(t) ? t : t.tasks || []);
                const activityList = Array.isArray(a) ? a : a.activities || [];
                setActivities([...activityList].sort((x, y) => new Date(y.created_at || 0) - new Date(x.created_at || 0)));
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
    }, [id]);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) return;
        try {
            setSubmitting(true);
            const user = getCurrentUser();
            await createTask({
                ...form,
                title: form.title.trim(),
                description: form.description.trim(),
                project_id: Number(id),
                assigned_to: user?.id || 1
            });
            setForm({ title: "", description: "", priority: "medium", status: "todo" });
            setShowTaskForm(false);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const openEditTask = (task) => {
        setEditingTask(task);
        setTaskEditForm({
            title: task.title || "",
            description: task.description || "",
            priority: String(task.priority || "medium").toLowerCase(),
            status: normalizeStatus(task.status)
        });
    };

    const handleSaveTask = async (e) => {
        e.preventDefault();
        if (!editingTask || !taskEditForm.title.trim()) return;
        try {
            setSubmitting(true);
            await updateTask(editingTask.id, {
                title: taskEditForm.title.trim(),
                description: taskEditForm.description.trim(),
                project_id: editingTask.project_id,
                assigned_to: editingTask.assigned_to,
                priority: taskEditForm.priority,
                status: taskEditForm.status
            });
            setEditingTask(null);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmDeleteTask = async () => {
        if (!deletingTask) return;
        try {
            setSubmitting(true);
            await deleteTask(deletingTask.id);
            setDeletingTask(null);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const openEditProject = () => {
        if (!project) return;
        setProjectForm({
            name: project.name || "",
            description: project.description || ""
        });
        setEditingProject(true);
    };

    const handleSaveProject = async (e) => {
        e.preventDefault();
        if (!project || !projectForm.name.trim()) return;
        try {
            setSubmitting(true);
            await updateProject(project.id, {
                name: projectForm.name.trim(),
                description: projectForm.description.trim(),
                created_by: project.created_by
            });
            setEditingProject(false);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmDeleteProject = async () => {
        if (!project) return;
        try {
            setSubmitting(true);
            await deleteProject(project.id);
            navigate("/projects", { replace: true });
        } catch (err) {
            setError(err.message);
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="card" style={{ padding: 24, fontSize: 12, color: "var(--text-muted)" }}>Loading project...</div>;
    }

    const completed = tasks.filter((t) => statusLabel(t.status) === "Completed").length;
    const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
    const isProjectCompleted = tasks.length > 0 && completed === tasks.length;

    return (
        <div>
            <Link
                to="/projects"
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    color: "var(--text-secondary)",
                    textDecoration: "none",
                    fontSize: 12,
                    fontWeight: 500,
                    marginBottom: 18
                }}
            >
                <ArrowLeft size={14} /> Back to Projects
            </Link>

            {error && <div className="alert-banner alert-error">{error}</div>}

            {project && (
                <div className="card" style={{ padding: 22, marginBottom: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20 }}>
                        <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                                <h1 style={{ margin: 0, fontSize: 21 }}>{project.name}</h1>
                                <span className={isProjectCompleted ? "badge badge-neutral" : "badge badge-success"}>
                                    {isProjectCompleted ? "Completed" : "Active"}
                                </span>
                            </div>
                            <p style={{ margin: "7px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
                                {project.description || "No description provided."}
                            </p>
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={openEditProject}>
                                <Pencil size={13} /> Edit
                            </button>
                            <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setDeletingProject(true)}>
                                <Trash2 size={13} /> Delete
                            </button>
                        </div>
                    </div>
                    <div style={{ display: "flex", gap: 28, marginTop: 22, paddingTop: 18, borderTop: "1px solid var(--border)", flexWrap: "wrap" }}>
                        <div>
                            <span style={{ display: "block", fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>CREATED</span>
                            <strong style={{ fontSize: 12 }}>{project.created_at ? new Date(project.created_at).toLocaleDateString() : "—"}</strong>
                        </div>
                        <div>
                            <span style={{ display: "block", fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>TASKS</span>
                            <strong style={{ fontSize: 12 }}>{tasks.length} total</strong>
                        </div>
                        <div>
                            <span style={{ display: "block", fontSize: 10, color: "var(--text-muted)", fontWeight: 600 }}>PROGRESS</span>
                            <strong style={{ fontSize: 12 }}>{progress}%</strong>
                        </div>
                    </div>
                </div>
            )}

            <div className="project-details-grid">
                <div className="card">
                    <div className="card-header">
                        <div>
                            <h3>Tasks</h3>
                            <span style={{ display: "block", marginTop: 4, fontSize: 11, color: "var(--text-muted)" }}>
                                Work items for this project
                            </span>
                        </div>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowTaskForm((v) => !v)}>
                            {showTaskForm ? <X size={14} /> : <Plus size={14} />}
                            {showTaskForm ? "Close" : "Add Task"}
                        </button>
                    </div>

                    {showTaskForm && (
                        <form onSubmit={handleCreateTask} style={{ padding: 18, borderBottom: "1px solid var(--border)", display: "grid", gap: 12 }}>
                            <div>
                                <label className="form-label" htmlFor="detail-task-title">Task Title</label>
                                <input
                                    id="detail-task-title"
                                    className="form-input"
                                    placeholder="e.g. Configure liveness probe"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="detail-task-desc">Description</label>
                                <textarea
                                    id="detail-task-desc"
                                    className="form-textarea"
                                    rows="2"
                                    placeholder="Task details..."
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                />
                            </div>
                            <div className="settings-grid">
                                <div>
                                    <label className="form-label" htmlFor="detail-task-priority">Priority</label>
                                    <select
                                        id="detail-task-priority"
                                        className="form-select"
                                        value={form.priority}
                                        onChange={(e) => setForm({ ...form, priority: e.target.value })}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="form-label" htmlFor="detail-task-status">Status</label>
                                    <select
                                        id="detail-task-status"
                                        className="form-select"
                                        value={form.status}
                                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowTaskForm(false)}>
                                    Cancel
                                </button>
                                <button className="btn btn-primary btn-sm" type="submit" disabled={submitting}>
                                    {submitting ? "Creating..." : "Create Task"}
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="table-wrapper">
                        {tasks.length === 0 ? (
                            <div className="empty-state">
                                <h3>No tasks in this project</h3>
                                <p>Add a task above to start tracking progress.</p>
                            </div>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Task</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: "right" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tasks.map((t) => (
                                        <tr key={t.id}>
                                            <td>
                                                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                                    {statusLabel(t.status) === "Completed" ? (
                                                        <CheckCircle2 size={15} style={{ color: "var(--success)", flexShrink: 0 }} />
                                                    ) : statusLabel(t.status) === "In Progress" ? (
                                                        <Clock3 size={15} style={{ color: "var(--warning)", flexShrink: 0 }} />
                                                    ) : (
                                                        <Circle size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                                                    )}
                                                    <span style={{ fontSize: 12, fontWeight: 500 }}>{t.title}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={priorityBadgeClass(t.priority)}>
                                                    {String(t.priority || "medium").charAt(0).toUpperCase() + String(t.priority || "medium").slice(1)}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={statusBadgeClass(t.status)}>{statusLabel(t.status)}</span>
                                            </td>
                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        className="icon-button"
                                                        title="Edit task"
                                                        onClick={() => openEditTask(t)}
                                                    >
                                                        <Pencil size={14} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-danger-outline btn-sm"
                                                        onClick={() => setDeletingTask(t)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3>Activity</h3>
                        <CalendarDays size={17} style={{ color: "var(--text-muted)" }} />
                    </div>
                    <div className="card-body">
                        {activities.length ? (
                            activities.slice(0, 10).map((a, index) => (
                                <div
                                    key={a.id}
                                    style={{
                                        padding: "10px 0",
                                        borderBottom: index === Math.min(activities.length, 10) - 1 ? "none" : "1px solid var(--border)"
                                    }}
                                >
                                    <strong style={{ fontSize: 12 }}>{String(a.action || "Activity").replaceAll("_", " ")}</strong>
                                    <p style={{ margin: "4px 0", fontSize: 11, color: "var(--text-secondary)" }}>
                                        {a.description || "Activity recorded."}
                                    </p>
                                    <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
                                        {a.created_at ? new Date(a.created_at).toLocaleString() : ""}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>No activity yet.</span>
                        )}
                    </div>
                </div>
            </div>

            {editingProject && (
                <div className="modal-backdrop" onClick={() => setEditingProject(false)}>
                    <form className="modal" onSubmit={handleSaveProject} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Edit Project</h3>
                            <button type="button" className="icon-button" onClick={() => setEditingProject(false)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div>
                                <label className="form-label" htmlFor="pd-edit-name">Project Name</label>
                                <input
                                    id="pd-edit-name"
                                    className="form-input"
                                    value={projectForm.name}
                                    onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="pd-edit-desc">Description</label>
                                <textarea
                                    id="pd-edit-desc"
                                    className="form-textarea"
                                    rows="3"
                                    value={projectForm.description}
                                    onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={() => setEditingProject(false)}>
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
                <div className="modal-backdrop" onClick={() => setDeletingProject(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Delete Project</h3>
                            <button type="button" className="icon-button" onClick={() => setDeletingProject(false)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: "var(--text-secondary)" }}>
                                Delete <strong>{project?.name}</strong> and all of its tasks? This action cannot be undone.
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={() => setDeletingProject(false)}>
                                Cancel
                            </button>
                            <button type="button" className="btn btn-danger" onClick={handleConfirmDeleteProject} disabled={submitting}>
                                {submitting ? "Deleting..." : "Delete Project"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editingTask && (
                <div className="modal-backdrop" onClick={() => setEditingTask(null)}>
                    <form className="modal" onSubmit={handleSaveTask} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Edit Task</h3>
                            <button type="button" className="icon-button" onClick={() => setEditingTask(null)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div>
                                <label className="form-label" htmlFor="pd-task-title">Title</label>
                                <input
                                    id="pd-task-title"
                                    className="form-input"
                                    value={taskEditForm.title}
                                    onChange={(e) => setTaskEditForm({ ...taskEditForm, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="pd-task-desc">Description</label>
                                <textarea
                                    id="pd-task-desc"
                                    className="form-textarea"
                                    rows="3"
                                    value={taskEditForm.description}
                                    onChange={(e) => setTaskEditForm({ ...taskEditForm, description: e.target.value })}
                                />
                            </div>
                            <div className="settings-grid">
                                <div>
                                    <label className="form-label" htmlFor="pd-task-priority">Priority</label>
                                    <select
                                        id="pd-task-priority"
                                        className="form-select"
                                        value={taskEditForm.priority}
                                        onChange={(e) => setTaskEditForm({ ...taskEditForm, priority: e.target.value })}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="form-label" htmlFor="pd-task-status">Status</label>
                                    <select
                                        id="pd-task-status"
                                        className="form-select"
                                        value={taskEditForm.status}
                                        onChange={(e) => setTaskEditForm({ ...taskEditForm, status: e.target.value })}
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={() => setEditingTask(null)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={submitting}>
                                {submitting ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {deletingTask && (
                <div className="modal-backdrop" onClick={() => setDeletingTask(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Delete Task</h3>
                            <button type="button" className="icon-button" onClick={() => setDeletingTask(null)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: "var(--text-secondary)" }}>
                                Are you sure you want to delete <strong>{deletingTask.title}</strong>?
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={() => setDeletingTask(null)}>
                                Cancel
                            </button>
                            <button type="button" className="btn btn-danger" onClick={handleConfirmDeleteTask} disabled={submitting}>
                                {submitting ? "Deleting..." : "Delete Task"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProjectDetails;
