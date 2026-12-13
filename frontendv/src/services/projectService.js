import request from "./api.js";

const BASE = import.meta.env?.VITE_PROJECT_SERVICE_URL || "http://localhost:4002";

export const getProjects = () => request(`${BASE}/projects`);
export const getProject = (id) => request(`${BASE}/projects/${id}`);

export const createProject = (project) =>
    request(`${BASE}/projects`, {
        method: "POST",
        body: JSON.stringify(project)
    });

export const updateProject = (id, project) =>
    request(`${BASE}/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(project)
    });

export const deleteProject = (id) =>
    request(`${BASE}/projects/${id}`, { method: "DELETE" });
