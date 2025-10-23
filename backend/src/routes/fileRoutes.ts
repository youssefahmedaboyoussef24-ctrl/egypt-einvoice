import { Router } from 'express';
import * as fileController from '../controllers/fileController';
import { authenticate } from '../middlewares/authMiddleware';
import upload from '../middlewares/uploadMiddleware';

const router = Router();

/**
 * @route   POST /api/files/upload
 * @desc    Upload a file
 * @access  Private
 */
router.post('/upload', authenticate, upload.single('file'), fileController.uploadFile);

/**
 * @route   GET /api/files/:documentId
 * @desc    Download a file
 * @access  Private
 */
router.get('/:documentId', authenticate, fileController.downloadFile);

/**
 * @route   GET /api/files
 * @desc    List all files for company
 * @access  Private
 */
router.get('/', authenticate, fileController.listDocuments);

export default router;