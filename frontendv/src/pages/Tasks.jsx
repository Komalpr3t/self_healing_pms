import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
    CheckCircle2,
    Circle,
    Clock3,
    Plus,
    Search,
    Pencil,
    X
} from "lucide-react";
import { getTasks, createTask, updateTask, deleteTask } from "../services/taskService";
import { getProjects } from "../services/projectService";
import { getCurrentUser } from "../services/authService";

const displayStatus = (value) => {
    const v = String(value || "todo").toLowerCase();
    if (["completed", "done"].includes(v)) return "Completed";
    if (["in-progress", "in_progress", "in progress"].includes(v)) return "In Progress";
    return "To Do";
};

const normalizeStatus = (value) => {
    const v = String(value || "todo").toLowerCase();
    if (["completed", "done"].includes(v)) return "completed";
    if (["in-progress", "in_progress", "in progress"].includes(v)) return "in-progress";
    return "todo";
};

const statusBadgeClass = (value) => {
    const s = displayStatus(value);
    if (s === "Completed") return "badge badge-success";
    if (s === "In Progress") return "badge badge-warning";
    return "badge badge-neutral";
};

const priorityBadgeClass = (priority) => {
    const p = String(priority || "medium").toLowerCase();
    if (p === "high") return "badge badge-danger";
    if (p === "medium") return "badge badge-warning";
    return "badge badge-neutral";
};

function Tasks() {
    const [searchParams, setSearchParams] = useSearchParams();
    const search = searchParams.get("search") || "";

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        project_id: "",
        priority: "medium",
        status: "todo",
        assigned_to: ""
    });

    const [editingTask, setEditingTask] = useState(null);
    const [editForm, setEditForm] = useState({
        title: "",
        description: "",
        project_id: "",
        priority: "medium",
        status: "todo"
    });
    const [deletingTask, setDeletingTask] = useState(null);

    const reload = useCallback(async () => {
        try {
            setError("");
            const [taskData, projectData] = await Promise.all([getTasks(), getProjects()]);
            setTasks(Array.isArray(taskData) ? taskData : taskData.tasks || []);
            setProjects(Array.isArray(projectData) ? projectData : projectData.projects || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        Promise.all([getTasks(), getProjects()])
            .then(([taskData, projectData]) => {
                if (!active) return;
                setTasks(Array.isArray(taskData) ? taskData : taskData.tasks || []);
                setProjects(Array.isArray(projectData) ? projectData : projectData.projects || []);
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

    const visibleTasks = useMemo(() => {
        const q = search.toLowerCase();
        return tasks.filter((task) => {
            const projectName = projects.find((p) => Number(p.id) === Number(task.project_id))?.name || "";
            const matchesSearch =
                task.title?.toLowerCase().includes(q) ||
                task.description?.toLowerCase().includes(q) ||
                projectName.toLowerCase().includes(q);
            const matchesStatus =
                statusFilter === "all" || normalizeStatus(task.status) === statusFilter;
            const matchesPriority =
                priorityFilter === "all" || String(task.priority || "medium").toLowerCase() === priorityFilter;
            return matchesSearch && matchesStatus && matchesPriority;
        });
    }, [tasks, projects, search, statusFilter, priorityFilter]);

    const handleSearchChange = (value) => {
        if (value) {
            setSearchParams({ search: value }, { replace: true });
        } else {
            setSearchParams({}, { replace: true });
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.project_id) return;

        try {
            setSubmitting(true);
            const user = getCurrentUser();
            await createTask({
                ...form,
                title: form.title.trim(),
                description: form.description.trim(),
                project_id: Number(form.project_id),
                assigned_to: form.assigned_to ? Number(form.assigned_to) : user?.id || 1
            });
            setForm({ title: "", description: "", project_id: "", priority: "medium", status: "todo", assigned_to: "" });
            setShowForm(false);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const openEditModal = (task) => {
        setEditingTask(task);
        setEditForm({
            title: task.title || "",
            description: task.description || "",
            project_id: String(task.project_id || ""),
            priority: String(task.priority || "medium").toLowerCase(),
            status: normalizeStatus(task.status)
        });
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        if (!editingTask || !editForm.title.trim()) return;
        try {
            setSubmitting(true);
            await updateTask(editingTask.id, {
                title: editForm.title.trim(),
                description: editForm.description.trim(),
                project_id: Number(editForm.project_id || editingTask.project_id),
                assigned_to: editingTask.assigned_to,
                priority: editForm.priority,
                status: editForm.status
            });
            setEditingTask(null);
            await reload();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmDelete = async () => {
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

    const statusIcon = (status) => {
        const s = displayStatus(status);
        if (s === "Completed") return <CheckCircle2 size={16} style={{ color: "var(--success)", flexShrink: 0 }} />;
        if (s === "In Progress") return <Clock3 size={16} style={{ color: "var(--warning)", flexShrink: 0 }} />;
        return <Circle size={16} style={{ color: "var(--text-muted)", flexShrink: 0 }} />;
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>My Tasks</h1>
                    <p>Track your assigned work and keep projects moving.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
                    {showForm ? <X size={16} /> : <Plus size={16} />}
                    {showForm ? "Close" : "New Task"}
                </button>
            </div>

            {showForm && (
                <form className="card" onSubmit={handleCreate} style={{ padding: 20, marginBottom: 20 }}>
                    <h3 style={{ margin: "0 0 14px", fontSize: 14 }}>Create New Task</h3>
                    {projects.length === 0 ? (
                        <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
                            Please <Link to="/projects" style={{ color: "var(--primary)", fontWeight: 600 }}>create a project</Link> first before adding tasks.
                        </p>
                    ) : (
                        <div style={{ display: "grid", gap: 12 }}>
                            <div>
                                <label className="form-label" htmlFor="new-task-title">Task Title</label>
                                <input
                                    id="new-task-title"
                                    className="form-input"
                                    placeholder="e.g. Set up Prometheus alerts"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="new-task-desc">Description</label>
                                <textarea
                                    id="new-task-desc"
                                    className="form-textarea"
                                    placeholder="Describe what needs to be done..."
                                    rows="2"
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                />
                            </div>
                            <div className="settings-grid">
                                <div>
                                    <label className="form-label" htmlFor="new-task-project">Project</label>
                                    <select
                                        id="new-task-project"
                                        className="form-select"
                                        value={form.project_id}
                                        onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                                        required
                                    >
                                        <option value="">Select project</option>
                                        {projects.map((p) => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                                    <div>
                                        <label className="form-label" htmlFor="new-task-priority">Priority</label>
                                        <select
                                            id="new-task-priority"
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
                                        <label className="form-label" htmlFor="new-task-status">Status</label>
                                        <select
                                            id="new-task-status"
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
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                                    Cancel
                                </button>
                                <button className="btn btn-primary" type="submit" disabled={submitting}>
                                    {submitting ? "Creating..." : "Create Task"}
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            )}

            {error && <div className="alert-banner alert-error">{error}</div>}

            <div className="stats-grid-3">
                <div className="card stat-card">
                    <div className="stat-label">Total Tasks</div>
                    <div className="stat-value">{loading ? "—" : tasks.length}</div>
                    <div className="stat-meta">All tasks</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-label">In Progress</div>
                    <div className="stat-value">{loading ? "—" : tasks.filter((t) => displayStatus(t.status) === "In Progress").length}</div>
                    <div className="stat-meta">Currently being worked on</div>
                </div>
                <div className="card stat-card">
                    <div className="stat-label">Completed</div>
                    <div className="stat-value">{loading ? "—" : tasks.filter((t) => displayStatus(t.status) === "Completed").length}</div>
                    <div className="stat-meta">Completed tasks</div>
                </div>
            </div>

            <div className="card">
                <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 9, color: "var(--text-muted)", flex: 1, minWidth: 200 }}>
                        <Search size={16} />
                        <input
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Search tasks or projects..."
                            style={{ width: "100%", border: "none", outline: "none", background: "transparent", fontSize: 12, color: "var(--text)" }}
                        />
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <select
                            className="form-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{ width: "auto", height: 34 }}
                        >
                            <option value="all">All statuses</option>
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                        <select
                            className="form-select"
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                            style={{ width: "auto", height: 34 }}
                        >
                            <option value="all">All priorities</option>
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                        </select>
                    </div>
                </div>

                <div className="table-wrapper">
                    {loading ? (
                        <div style={{ padding: 20, fontSize: 12, color: "var(--text-muted)" }}>Loading tasks...</div>
                    ) : visibleTasks.length === 0 ? (
                        <div className="empty-state">
                            <h3>No tasks found</h3>
                            <p>{search || statusFilter !== "all" || priorityFilter !== "all" ? "Try clearing your search or filters." : "Create your first task to get started."}</p>
                        </div>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Task</th>
                                    <th>Project</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Assignee</th>
                                    <th style={{ textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleTasks.map((task) => {
                                    const projectName = projects.find((p) => Number(p.id) === Number(task.project_id))?.name;
                                    const priorityLabel = String(task.priority || "medium");
                                    return (
                                        <tr key={task.id}>
                                            <td>
                                                <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                                                    {statusIcon(task.status)}
                                                    <strong style={{ fontSize: 12 }}>{task.title}</strong>
                                                </div>
                                            </td>
                                            <td>
                                                <Link
                                                    to={`/projects/${task.project_id}`}
                                                    style={{ color: "var(--primary)", textDecoration: "none", fontWeight: 500 }}
                                                >
                                                    {projectName || `Project #${task.project_id}`}
                                                </Link>
                                            </td>
                                            <td>
                                                <span className={priorityBadgeClass(priorityLabel)}>
                                                    {priorityLabel.charAt(0).toUpperCase() + priorityLabel.slice(1)}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={statusBadgeClass(task.status)}>
                                                    {displayStatus(task.status)}
                                                </span>
                                            </td>
                                            <td>{task.assigned_to ? `User #${task.assigned_to}` : "Unassigned"}</td>
                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        className="icon-button"
                                                        title="Edit task"
                                                        onClick={() => openEditModal(task)}
                                                    >
                                                        <Pencil size={14} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-danger-outline btn-sm"
                                                        onClick={() => setDeletingTask(task)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {editingTask && (
                <div className="modal-backdrop" onClick={() => setEditingTask(null)}>
                    <form className="modal" onSubmit={handleSaveEdit} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Edit Task</h3>
                            <button type="button" className="icon-button" onClick={() => setEditingTask(null)}>
                                <X size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div>
                                <label className="form-label" htmlFor="edit-task-title">Title</label>
                                <input
                                    id="edit-task-title"
                                    className="form-input"
                                    value={editForm.title}
                                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="edit-task-desc">Description</label>
                                <textarea
                                    id="edit-task-desc"
                                    className="form-textarea"
                                    rows="3"
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                />
                            </div>
                            <div className="settings-grid">
                                <div>
                                    <label className="form-label" htmlFor="edit-task-priority">Priority</label>
                                    <select
                                        id="edit-task-priority"
                                        className="form-select"
                                        value={editForm.priority}
                                        onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="form-label" htmlFor="edit-task-status">Status</label>
                                    <select
                                        id="edit-task-status"
                                        className="form-select"
                                        value={editForm.status}
                                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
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
                            <button type="button" className="btn btn-danger" onClick={handleConfirmDelete} disabled={submitting}>
                                {submitting ? "Deleting..." : "Delete Task"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Tasks;
