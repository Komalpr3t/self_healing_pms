import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

const store = new Map();
globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
};

const {
    saveAuthData,
    getCurrentUser,
    updateStoredUser,
    isAuthenticated,
    logoutUser
} = await import("./authService.js");

function makeJwt(payload) {
    const b64 = (obj) =>
        btoa(JSON.stringify(obj))
            .replace(/\+/g, "-")
            .replace(/\//g, "_")
            .replace(/=+$/, "");
    return `${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}.signature`;
}

describe("authService helpers", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it("stores, reads, updates, and clears auth state", () => {
        const token = makeJwt({ userId: 1, exp: Math.floor(Date.now() / 1000) + 3600 });
        saveAuthData({ token, user: { id: 1, name: "Jane", email: "jane@example.com" } });

        assert.equal(isAuthenticated(), true);
        assert.equal(getCurrentUser().name, "Jane");

        updateStoredUser({ name: "Jane Doe" });
        assert.equal(getCurrentUser().name, "Jane Doe");

        logoutUser();
        assert.equal(isAuthenticated(), false);
        assert.equal(getCurrentUser(), null);
    });

    it("invalidates expired JWT tokens automatically", () => {
        const expired = makeJwt({ userId: 1, exp: Math.floor(Date.now() / 1000) - 60 });
        saveAuthData({ token: expired, user: { id: 1, name: "Old" } });

        assert.equal(isAuthenticated(), false);
        assert.equal(getCurrentUser(), null);
    });
});
