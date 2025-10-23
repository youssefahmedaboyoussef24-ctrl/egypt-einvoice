import { Request, Response, NextFunction } from 'express';
import DatabaseManager from '../config/dbManager';

/**
 * Trial mode middleware
 * وسيط وضع التجربة للتحقق من عدد الفواتير المسموح بها
 */
export const checkTrialLimit = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user?.companyId) {
      return res.status(400).json({
        success: false,
        message: 'Company ID not found'
      });
    }

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    
    // Get company details
    const company = await prisma.company.findUnique({
      where: { id: req.user.companyId }
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Trial mode logic removed: no isTrialMode or trialInvoices in schema

  return next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error checking trial limit'
    });
  }
  return null;
};

/**
 * Increment trial invoice count
 * زيادة عداد فواتير النسخة التجريبية
 */
// export const incrementTrialCount = async (companyId: number) => {
//   const prisma = DatabaseManager.getInstance().getPrismaClient();
  
  // trialInvoices field does not exist in schema, so this logic is removed or should be updated to match your schema
  // await prisma.company.update({
  //   where: { id: companyId },
  //   data: {
  //     trialInvoices: {
  //       increment: 1
  //     }
  //   }
  // });
// };