import multer from 'multer';
import env from '../config/env';

/**
 * Multer configuration for file uploads
 * إعداد Multer لرفع الملفات
 */

// Configure storage
const storage = multer.memoryStorage();

// Configure file filter
const fileFilter = (_req: any, file: any, cb: any) => {
  // Allow only specific file types
  const allowedMimes = [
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
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

// Create multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_FILE_SIZE // Max file size in bytes
  }
});

export default upload;