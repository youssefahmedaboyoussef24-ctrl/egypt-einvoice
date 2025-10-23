import { Request, Response } from 'express';
import { z } from 'zod';
import DatabaseManager from '../config/dbManager';
import logger from '../config/logger';

// Validation schemas
const createCompanySchema = z.object({
  name: z.string().min(3),
  taxNumber: z.string().min(5),
  address: z.string().min(5),
  phone: z.string().optional(),
  email: z.string().email().optional()
});

/**
 * Create new company controller
 * تحكم إنشاء شركة جديدة
 */
export const createCompany = async (req: Request, res: Response) => {
  try {
    const data = createCompanySchema.parse(req.body);
    const dbManager = DatabaseManager.getInstance();
    const prisma = dbManager.getPrismaClient();

    // Check if company exists
    const existingCompany = await prisma.company.findFirst({
      where: {
        OR: [
          { name: data.name },
          { taxNumber: data.taxNumber }
        ]
      }
    });

    if (existingCompany) {
      return res.status(400).json({
        success: false,
        message: 'Company with this name or tax number already exists'
      });
    }

    // Create company database
    const dbCreated = await dbManager.createCompanyDB(data.name);
    if (!dbCreated) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create company database'
      });
    }

    // Create company record
    const company = await prisma.company.create({
      data: {
        ...data
      }
    });

    // Update user's company if they don't have one
    if (req.user && !req.user.companyId) {
      await prisma.user.update({
        where: { id: req.user.id },
        data: { companyId: company.id }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      data: company
    });
  } catch (error) {
    logger.error('Error creating company:', error);
    return res.status(500).json({ success: false, message: 'Error creating company' });
  }
    return null;
  };

/**
 * Get company details controller
 * تحكم الحصول على تفاصيل الشركة
 */
export const getCompanyDetails = async (req: Request, res: Response) => {
  try {
    const companyId = req.user?.companyId;
    
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const company = await prisma.company.findUnique({
      where: { id: companyId }
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.json({
      success: true,
      data: company
    });
  } catch (error) {
    logger.error('Error getting company details:', error);
    return res.status(500).json({ success: false, message: 'Error getting company details' });
  }
    return null;
  };

/**
 * Update company details controller
 * تحكم تحديث بيانات الشركة
 */
export const updateCompany = async (req: Request, res: Response) => {
  try {
    const companyId = req.user?.companyId;
    
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    const data = createCompanySchema.partial().parse(req.body);
    const prisma = DatabaseManager.getInstance().getPrismaClient();

    const company = await prisma.company.update({
      where: { id: companyId },
      data
    });

    res.json({
      success: true,
      message: 'Company updated successfully',
      data: company
    });
  } catch (error) {
    logger.error('Error updating company:', error);
    return res.status(500).json({ success: false, message: 'Error updating company' });
  }
    return null;
  };

/**
 * Activate company (disable trial mode) controller
 * تحكم تفعيل الشركة (إيقاف الوضع التجريبي)
 */
export const activateCompany = async (req: Request, res: Response) => {
  try {
    const companyId = req.user?.companyId;
    
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const company = await prisma.company.update({
      where: { id: companyId },
      data: {}
    });

    res.json({
      success: true,
      message: 'Company activated successfully',
      data: company
    });
  } catch (error) {
    logger.error('Error activating company:', error);
    return res.status(500).json({ success: false, message: 'Error activating company' });
  }
    return null;
  };