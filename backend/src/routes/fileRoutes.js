"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var fileController = require("../controllers/fileController");
var authMiddleware_1 = require("../middlewares/authMiddleware");
var uploadMiddleware_1 = require("../middlewares/uploadMiddleware");
var router = (0, express_1.Router)();
/**
 * @route   POST /api/files/upload
 * @desc    Upload a file
 * @access  Private
 */
router.post('/upload', authMiddleware_1.authenticate, uploadMiddleware_1.default.single('file'), fileController.uploadFile);
/**
 * @route   GET /api/files/:documentId
 * @desc    Download a file
 * @access  Private
 */
router.get('/:documentId', authMiddleware_1.authenticate, fileController.downloadFile);
/**
 * @route   GET /api/files
 * @desc    List all files for company
 * @access  Private
 */
router.get('/', authMiddleware_1.authenticate, fileController.listDocuments);
exports.default = router;
