import request from "./api.js";

const BASE = import.meta.env?.VITE_TASK_SERVICE_URL || "http://localhost:4003";

export const getTasks = () => request(`${BASE}/tasks`);
export const getTask = (id) => request(`${BASE}/tasks/${id}`);
export const getTasksByProject = (projectId) =>
    request(`${BASE}/tasks/project/${projectId}`);

export const createTask = (task) =>
    request(`${BASE}/tasks`, {
        method: "POST",
        body: JSON.stringify(task)
    });

export const updateTask = (id, task) =>
    request(`${BASE}/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify(task)
    });

export const deleteTask = (id) =>
    request(`${BASE}/tasks/${id}`, { method: "DELETE" });
