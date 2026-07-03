import { body } from "express-validator";
import { validationResult } from "express-validator";

export const validateCreateResume = [
    body("title")
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage("Title must be under 100 characters"),

    handleValidationErrors,
];

export const validateUpdateResume = [
    body("title")
        .optional()
        .trim()
        .isLength({ max: 100 }).withMessage("Title must be under 100 characters"),

    body("accent_color")
        .optional()
        .matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
        .withMessage("Invalid hex color format"),

    body("template")
        .optional()
        .isString().withMessage("Template must be a string"),

    body("professional_summary")
        .optional()
        .isLength({ max: 1000 }).withMessage("Summary must be under 1000 characters"),

    handleValidationErrors,
];

function handleValidationErrors(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
        });
    }
    next();
}