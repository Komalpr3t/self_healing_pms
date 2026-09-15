const AUTH_SERVICE_URL =
    import.meta.env.VITE_AUTH_SERVICE_URL || "http://localhost:4001";

export async function registerUser(userData) {
    const response = await fetch(`${AUTH_SERVICE_URL}/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json();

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

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Login failed");
    }

    return data;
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

    return user ? JSON.parse(user) : null;
}

export function logoutUser() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
}