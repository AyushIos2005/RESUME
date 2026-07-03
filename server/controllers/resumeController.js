import Resume from "../models/Resume.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";

// POST /api/resumes/create
export const createResume = asyncHandler(async (req, res) => {
    const { title, template, accent_color } = req.body;

    // Limit resumes per user to 20
    const count = await Resume.countDocuments({ userId: req.userId });
    if (count >= 20) {
        res.status(400);
        throw new Error("Resume limit reached (max 20). Delete one to create a new one.");
    }

    const resume = await Resume.create({
        userId:       req.userId,
        title:        title        || "Untitled Resume",
        template:     template     || "classic",
        accent_color: accent_color || "#3b82f6",
    });

    return ApiResponse.success(res, 201, "Resume created successfully", { resume });
});

// GET /api/resumes
export const getUserResumes = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, search = "", sortBy = "updatedAt" } = req.query;

    const query = { userId: req.userId };
    if (search) query.title = { $regex: search, $options: "i" };

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Resume.countDocuments(query);

    const resumes = await Resume.find(query)
        .sort({ [sortBy]: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select("title template accent_color public createdAt updatedAt");

    return ApiResponse.success(res, 200, "Resumes fetched", {
        resumes,
        pagination: {
            total,
            page:       parseInt(page),
            pages:      Math.ceil(total / parseInt(limit)),
            limit:      parseInt(limit),
            hasMore:    skip + resumes.length < total,
        },
    });
});

// GET /api/resumes/:id
export const getResumeById = asyncHandler(async (req, res) => {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
        res.status(404);
        throw new Error("Resume not found");
    }

    const isOwner = req.userId && resume.userId.toString() === req.userId;

    if (!isOwner && !resume.public) {
        res.status(403);
        throw new Error("This resume is private");
    }

    return ApiResponse.success(res, 200, "Resume fetched", { resume });
});

// PUT /api/resumes/:id
export const updateResume = asyncHandler(async (req, res) => {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
        res.status(404);
        throw new Error("Resume not found");
    }

    if (resume.userId.toString() !== req.userId) {
        res.status(403);
        throw new Error("Access denied");
    }

    // Prevent userId from being overwritten
    delete req.body.userId;

    const updated = await Resume.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
    );

    return ApiResponse.success(res, 200, "Resume updated successfully", { resume: updated });
});

// DELETE /api/resumes/:id
export const deleteResume = asyncHandler(async (req, res) => {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
        res.status(404);
        throw new Error("Resume not found");
    }

    if (resume.userId.toString() !== req.userId) {
        res.status(403);
        throw new Error("Access denied");
    }

    await Resume.findByIdAndDelete(req.params.id);

    return ApiResponse.success(res, 200, "Resume deleted successfully");
});

// PUT /api/resumes/:id/toggle-public
export const toggleResumePublic = asyncHandler(async (req, res) => {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
        res.status(404);
        throw new Error("Resume not found");
    }

    if (resume.userId.toString() !== req.userId) {
        res.status(403);
        throw new Error("Access denied");
    }

    resume.public = !resume.public;
    await resume.save();

    return ApiResponse.success(res, 200,
        `Resume is now ${resume.public ? "public 🌐" : "private 🔒"}`,
        { public: resume.public }
    );
});

// POST /api/resumes/:id/duplicate
export const duplicateResume = asyncHandler(async (req, res) => {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
        res.status(404);
        throw new Error("Resume not found");
    }

    if (resume.userId.toString() !== req.userId) {
        res.status(403);
        throw new Error("Access denied");
    }

    const count = await Resume.countDocuments({ userId: req.userId });
    if (count >= 20) {
        res.status(400);
        throw new Error("Resume limit reached (max 20)");
    }

    const { _id, createdAt, updatedAt, ...resumeData } = resume.toObject();

    const duplicate = await Resume.create({
        ...resumeData,
        title:  `${resume.title} (Copy)`,
        public: false,
    });

    return ApiResponse.success(res, 201, "Resume duplicated", { resume: duplicate });
});