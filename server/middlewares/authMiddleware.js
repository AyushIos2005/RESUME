import { verifyToken } from "../utils/generateToken.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

// Protect — requires valid JWT
export const protect = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401);
        throw new Error("No token provided, authorization denied");
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token); // throws if invalid/expired

    // Attach fresh user to request (ensures user still exists)
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
        res.status(401);
        throw new Error("User no longer exists");
    }

    req.user   = user;
    req.userId = user._id.toString();
    next();
});

// Optional auth — attaches user if token present, continues either way
export const optionalAuth = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (authHeader?.startsWith("Bearer ")) {
        try {
            const token   = authHeader.split(" ")[1];
            const decoded = verifyToken(token);
            const user    = await User.findById(decoded.userId).select("-password");
            if (user) {
                req.user   = user;
                req.userId = user._id.toString();
            }
        } catch { /* continue as guest */ }
    }
    next();
});