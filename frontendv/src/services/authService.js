import request from "./api.js";

const AUTH_SERVICE_URL =
    import.meta.env?.VITE_AUTH_SERVICE_URL || "http://localhost:4001";

export async function registerUser(userData) {
    const response = await fetch(`${AUTH_SERVICE_URL}/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Registration failed");
    }

    return data;
}

export async function loginUser(credentials) {
    const response = await fetch(`${AUTH_SERVICE_URL}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(credentials)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Login failed");
    }

    return data;
}

export async function updateProfile(name) {
    return request(`${AUTH_SERVICE_URL}/profile`, {
        method: "PUT",
        body: JSON.stringify({ name })
    });
}

export async function changePassword(currentPassword, newPassword) {
    return request(`${AUTH_SERVICE_URL}/change-password`, {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword })
    });
}

export function saveAuthData(data) {
    if (data.token) {
        localStorage.setItem("token", data.token);
    }

    if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
    }
}

export function getToken() {
    return localStorage.getItem("token");
}

export function getCurrentUser() {
    const user = localStorage.getItem("user");
    if (!user) return null;
    try {
        return JSON.parse(user);
    } catch {
        return null;
    }
}

export function updateStoredUser(partialUser) {
    const current = getCurrentUser();
    if (!current) return null;
    const updated = { ...current, ...partialUser };
    localStorage.setItem("user", JSON.stringify(updated));
    return updated;
}

export function isAuthenticated() {
    const token = getToken();
    if (!token) return false;

    try {
        const parts = token.split(".");
        if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            if (payload.exp && payload.exp * 1000 < Date.now()) {
                logoutUser();
                return false;
            }
        }
    } catch {
        // Ignore malformed token payload check and rely on backend validation
    }

    return true;
}

export function logoutUser() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
}
