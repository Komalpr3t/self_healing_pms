const crypto = require("crypto");

function base64UrlDecode(segment) {
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
    return Buffer.from(normalized + pad, "base64");
}

function verifyHs256Jwt(token, secret) {
    if (!token || typeof token !== "string") {
        throw new Error("Missing token");
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
        throw new Error("Invalid token format");
    }

    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const header = JSON.parse(base64UrlDecode(encodedHeader).toString("utf8"));
    if (header.alg !== "HS256") {
        throw new Error("Unsupported token algorithm");
    }

    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const expectedSig = crypto
        .createHmac("sha256", secret)
        .update(signingInput)
        .digest();
    const actualSig = base64UrlDecode(encodedSignature);

    if (
        expectedSig.length !== actualSig.length ||
        !crypto.timingSafeEqual(expectedSig, actualSig)
    ) {
        throw new Error("Invalid token signature");
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload).toString("utf8"));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
        throw new Error("Token expired");
    }

    return payload;
}

function getJwtSecret() {
    if (process.env.JWT_SECRET) {
        return process.env.JWT_SECRET;
    }
    if (process.env.NODE_ENV === "production") {
        throw new Error("JWT_SECRET environment variable must be set in production");
    }
    return "self_healing_pms_super_secret_key";
}

function createAuthMiddleware({ allowInternalKey = false } = {}) {
    return function requireAuth(req, res, next) {
        if (allowInternalKey) {
            const configuredKey = process.env.INTERNAL_SERVICE_KEY;
            const providedKey = req.headers["x-internal-service-key"];
            if (configuredKey && providedKey && providedKey === configuredKey) {
                req.user = { userId: 0, internal: true };
                return next();
            }
        }

        const authHeader = req.headers.authorization || "";
        const [scheme, token] = authHeader.split(" ");

        if (scheme !== "Bearer" || !token) {
            return res.status(401).json({ message: "Authentication required" });
        }

        try {
            req.user = verifyHs256Jwt(token, getJwtSecret());
            return next();
        } catch (error) {
            return res.status(401).json({ message: error.message || "Invalid token" });
        }
    };
}

module.exports = {
    verifyHs256Jwt,
    createAuthMiddleware,
    getJwtSecret
};
