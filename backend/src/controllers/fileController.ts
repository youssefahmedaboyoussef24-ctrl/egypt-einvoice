import { Request, Response } from 'express';
import { FileUtils } from '../utils/fileUtils';
import DatabaseManager from '../config/dbManager';
import logger from '../config/logger';
import { z } from 'zod';

// Validation schema for file metadata
const fileMetadataSchema = z.object({
  category: z.enum(['invoice', 'receipt', 'contract', 'other']).default('other'),
  description: z.string().optional()
});

/**
 * Upload file controller
 * تحكم رفع الملف
 */
export const uploadFile = async (req: Request, res: Response) => {
  try {
    const companyId = req.user?.companyId;
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const metadata = fileMetadataSchema.parse(req.body);
    const prisma = DatabaseManager.getInstance().getPrismaClient();

    // Get company details
    const company = await prisma.company.findUnique({
      where: { id: companyId }
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Save file to archive
    const { filename, path: filePath } = await FileUtils.saveToArchive(
      company.name,
      req.file.buffer,
      req.file.originalname,
      metadata.category
    );

    // Create document record
    const document = await prisma.document.create({
      data: {
        filename,
        path: filePath,
        type: FileUtils.getMimeType(req.file.originalname),
        size: req.file.size,
        companyId
        // If you need to store extra data, use 'content' or another schema field
      }
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: document
    });
  } catch (error) {
    logger.error('Error uploading file:', error);
    return res.status(500).json({ success: false, message: 'Error uploading file' });
  }
    return null;
  };

/**
 * Download file controller
 * تحكم تحميل الملف
 */
export const downloadFile = async (req: Request, res: Response) => {
  try {
    const { documentId } = req.params;
    const companyId = req.user?.companyId;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    
    // Get document details
    const document = await prisma.document.findFirst({
      where: {
        id: Number(documentId),
        companyId
      }
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Read file from archive
    const fileBuffer = await FileUtils.getFromArchive(document.path);

    // Set response headers
    res.setHeader('Content-Type', document.type);
    res.setHeader('Content-Disposition', `attachment; filename="${document.filename}"`);
    res.setHeader('Content-Length', document.size);

    // Send file
    res.send(fileBuffer);
  } catch (error) {
    logger.error('Error downloading file:', error);
    return res.status(500).json({ success: false, message: 'Error downloading file' });
  }
    return null;
  };

/**
 * List company documents controller
 * تحكم عرض قائمة مستندات الشركة
 */
export const listDocuments = async (req: Request, res: Response) => {
  try {
    const companyId = req.user?.companyId;
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const documents = await prisma.document.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: documents
    });
  } catch (error) {
    logger.error('Error listing documents:', error);
    return res.status(500).json({ success: false, message: 'Error listing documents' });
  }
    return null;
  };