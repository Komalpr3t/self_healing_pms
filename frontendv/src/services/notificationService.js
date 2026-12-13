import request from "./api.js";

const BASE =
    import.meta.env?.VITE_NOTIFICATION_SERVICE_URL ||
    "http://localhost:4005";

export const getNotifications = () => request(`${BASE}/notifications`);

export const getUserNotifications = (userId) =>
    request(`${BASE}/notifications/user/${userId}`);

export const markNotificationAsRead = (id) =>
    request(`${BASE}/notifications/${id}/read`, { method: "PUT" });

export const deleteNotification = (id) =>
    request(`${BASE}/notifications/${id}`, { method: "DELETE" });
