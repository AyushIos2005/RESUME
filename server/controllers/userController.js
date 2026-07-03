import User from "../models/User.js";
import bcrypt from "bcrypt";
import asyncHandler from "../utils/asyncHandler.js";
import { generateAccessToken } from "../utils/generateToken.js";
import { ApiResponse } from "../utils/apiResponse.js";

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 12;

// POST /api/users/register
export const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        res.status(400);
        throw new Error("User already exists with this email");
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({ name, email, password: hashedPassword });

    const token = generateAccessToken(user._id);

    return ApiResponse.success(res, 201, "Account created successfully", {
        token,
        user: {
            _id:       user._id,
            name:      user.name,
            email:     user.email,
            createdAt: user.createdAt,
        },
    });
});

// POST /api/users/login
export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
        res.status(401);
        throw new Error("Invalid credentials");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        res.status(401);
        throw new Error("Invalid credentials");
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateAccessToken(user._id);

    return ApiResponse.success(res, 200, "Login successful", {
        token,
        user: {
            _id:       user._id,
            name:      user.name,
            email:     user.email,
            lastLogin: user.lastLogin,
        },
    });
});

// GET /api/users/profile
export const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.userId)
        .select("-password")
        .populate("resumeCount");

    return ApiResponse.success(res, 200, "Profile fetched", { user });
});

// PUT /api/users/profile
export const updateUserProfile = asyncHandler(async (req, res) => {
    const { name, email, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.userId).select("+password");

    // Email change — check uniqueness
    if (email && email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
            res.status(400);
            throw new Error("Email already in use by another account");
        }
        user.email = email;
    }

    if (name) user.name = name;

    // Password change
    if (currentPassword && newPassword) {
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            res.status(400);
            throw new Error("Current password is incorrect");
        }
        user.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    }

    await user.save();
    user.password = undefined;

    return ApiResponse.success(res, 200, "Profile updated successfully", { user });
});

// DELETE /api/users/account
export const deleteAccount = asyncHandler(async (req, res) => {
    const { password } = req.body;

    const user = await User.findById(req.userId).select("+password");
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        res.status(400);
        throw new Error("Incorrect password");
    }

    // Delete all resumes + user
    await Resume.deleteMany({ userId: req.userId });
    await User.findByIdAndDelete(req.userId);

    return ApiResponse.success(res, 200, "Account deleted successfully");
});