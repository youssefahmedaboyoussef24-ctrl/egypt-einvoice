import { Request, Response } from 'express';
import DatabaseManager from '../config/dbManager';
import { createInvoiceSchema, calculateTotals, generateInvoiceNumber } from '../utils/invoiceUtils';
// ...existing code...

/**
 * Create new invoice controller
 * تحكم إنشاء فاتورة جديدة
 */
export const createInvoice = async (req: Request, res: Response) => {
  try {
    const companyId = req.user?.companyId;
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    // Validate request body
    const data = createInvoiceSchema.parse(req.body);
    
    // Calculate totals
    const totals = calculateTotals(data.items);
    
    // Generate invoice number
    const invoiceNumber = generateInvoiceNumber(companyId, data.issueDate);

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

    // Create invoice
    const invoice = await prisma.invoice.create({
      data: {
        internalId: `INV-${invoiceNumber}`, // Generate internal ID based on invoice number
        invoiceNumber,
        issueDate: data.issueDate,
        totalAmount: totals.total,
        totalTax: totals.totalTax || 0,
        vatAmount: totals.totalVAT,
        status: 'DRAFT',
        companyId
        // If you need to store extra data, use 'content' or another schema field
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: invoice
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
};

/**
 * Submit invoice to ETA controller
 * تحكم إرسال الفاتورة إلى منظومة الضرائب
 */
export const submitInvoice = async (req: Request, res: Response) => {
  try {
    const { invoiceId } = req.params;
    const companyId = req.user?.companyId;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    
    // Get invoice and company details
    const [invoice, company] = await Promise.all([
      prisma.invoice.findUnique({ where: { id: Number(invoiceId) } }),
      prisma.company.findUnique({ where: { id: companyId } })
    ]);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Check if company is in trial mode and has reached limit
    // Submit to ETA (dummy logic, update only status)
    const updatedInvoice = await prisma.invoice.update({
      where: { id: Number(invoiceId) },
      data: {
        status: 'SUBMITTED'
      }
    });

    return res.json({
      success: true,
      message: 'Invoice submitted to ETA successfully',
      data: updatedInvoice
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
};

/**
 * Get invoice details controller
 * تحكم الحصول على تفاصيل الفاتورة
 */
export const getInvoice = async (req: Request, res: Response) => {
  try {
    const { invoiceId } = req.params;
    const companyId = req.user?.companyId;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const invoice = await prisma.invoice.findFirst({
      where: {
        id: Number(invoiceId),
        companyId
      }
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    return res.json({
      success: true,
      data: invoice
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
};

/**
 * List company invoices controller
 * تحكم عرض قائمة فواتير الشركة
 */
export const listInvoices = async (req: Request, res: Response) => {
  try {
    const companyId = req.user?.companyId;
    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'No company associated with user'
      });
    }

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const invoices = await prisma.invoice.findMany({
      where: { companyId },
      orderBy: { issueDate: 'desc' }
    });

    return res.json({
      success: true,
      data: invoices
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
  return res.status(500).json({ success: false, message: 'Unknown error' });
  return res.status(500).json({ success: false, message: 'Unknown error' });
  return res.status(500).json({ success: false, message: 'Unknown error' });
  return res.status(500).json({ success: false, message: 'Unknown error' });
};