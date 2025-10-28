"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var multer_1 = require("multer");
var env_1 = require("../config/env");
/**
 * Multer configuration for file uploads
 * إعداد Multer لرفع الملفات
 */
// Configure storage
var storage = multer_1.default.memoryStorage();
// Configure file filter
var fileFilter = function (_req, file, cb) {
    // Allow only specific file types
    var allowedMimes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new Error('Invalid file type'), false);
    }
};
// Create multer instance
var upload = (0, multer_1.default)({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: env_1.default.MAX_FILE_SIZE // Max file size in bytes
    }
});
exports.default = upload;
