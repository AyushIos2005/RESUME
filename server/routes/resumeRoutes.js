import express from "express";
import {
    createResume,
    getUserResumes,
    getResumeById,
    updateResume,
    deleteResume,
    toggleResumePublic,
    duplicateResume,
} from "../controllers/resumeController.js";
import { protect, optionalAuth } from "../middlewares/authMiddleware.js";
import { validateCreateResume, validateUpdateResume } from "../validators/resumeValidator.js";
import { resumeLimiter } from "../middlewares/rateLimitMiddleware.js";

const router = express.Router();

router.post("/create",           protect,       resumeLimiter, validateCreateResume, createResume);
router.get("/",                  protect,                                            getUserResumes);
router.get("/:id",               optionalAuth,                                       getResumeById);
router.put("/:id",               protect,       resumeLimiter, validateUpdateResume, updateResume);
router.delete("/:id",            protect,                                            deleteResume);
router.put("/:id/toggle-public", protect,                                            toggleResumePublic);
router.post("/:id/duplicate",    protect,       resumeLimiter,                       duplicateResume);

export default router;