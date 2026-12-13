import request from "./api.js";

const BASE = import.meta.env?.VITE_ACTIVITY_SERVICE_URL || "http://localhost:4004";

export const getActivities = () => request(`${BASE}/activities`);
export const getProjectActivities = (projectId) =>
    request(`${BASE}/activities/project/${projectId}`);
