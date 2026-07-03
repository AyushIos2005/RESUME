import express from "express";
import {
    analyzeResume,
    getSuggestion,
    chatWithAgent,
    scoreResume,
    tailorResume,
} from "../controllers/userController.js";
import { protect } from "../middlewares/authMiddleware.js";
import rateLimit from "express-rate-limit";

// Strict limit for AI routes — they're expensive
const aiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max:      30,
    message:  { success: false, message: "AI request limit reached (30/hour), please wait" },
});

const router = express.Router();

// All AI routes require auth + rate limiting
router.post("/analyze",  protect, aiLimiter, analyzeResume);
router.post("/suggest",  protect, aiLimiter, getSuggestion);
router.post("/chat",     protect, aiLimiter, chatWithAgent);
router.post("/score",    protect, aiLimiter, scoreResume);
router.post("/tailor",   protect, aiLimiter, tailorResume);

export default router;