import express from "express";
import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  deleteAccount,
} from "../controllers/userController.js"; // ✅ FIXED PATH

import { protect } from "../middlewares/authMiddleware.js";
import {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
} from "../validators/userValidator.js";
import { authLimiter } from "../middlewares/rateLimitMiddleware.js";

const router = express.Router();

// AUTH
router.post("/register", authLimiter, validateRegister, registerUser);
router.post("/login", authLimiter, validateLogin, loginUser);

// USER
router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, validateProfileUpdate, updateUserProfile);
router.delete("/account", protect, deleteAccount);

export default router;