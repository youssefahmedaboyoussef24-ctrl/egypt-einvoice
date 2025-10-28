"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = exports.errorHandler = void 0;
var zod_1 = require("zod");
var logger_1 = require("../config/logger");
var env_1 = require("../config/env");
/**
 * Global error handling middleware
 * وسيط معالجة الأخطاء العام
 */
var errorHandler = function (err, _req, res, _next) {
    logger_1.default.error(err.stack);
    // Handle Zod validation errors
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: err.errors
        });
    }
    // Handle Prisma errors
    if (err.name === 'PrismaClientKnownRequestError') {
        return res.status(400).json({
            success: false,
            message: 'Database error',
            error: env_1.default.NODE_ENV === 'development' ? err.message : 'An error occurred'
        });
    }
    // Default error response
    return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: env_1.default.NODE_ENV === 'development' ? err.message : 'An error occurred'
    });
};
exports.errorHandler = errorHandler;
/**
 * Not found middleware
 * وسيط معالجة المسارات غير الموجودة
 */
var notFound = function (req, res) {
    res.status(404).json({
        success: false,
        message: "Route ".concat(req.originalUrl, " not found")
    });
};
exports.notFound = notFound;
