import express from 'express';
import { DatabaseService } from '../../database/DatabaseService';
import logger from '../../../config/logger';

export default function invoicesRouter(db: DatabaseService) {
  const router = express.Router();

  // الحصول على قائمة الفواتير
  router.get('/', async (req, res) => {
    try {
      const filters = req.query;
      const invoices = await db.getInvoices(filters);
      res.json({
        status: 'success',
        data: invoices,
      });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'حدث خطأ غير متوقع';
      logger.error('Error fetching invoices', { error: errorMsg });
      res.status(500).json({
        status: 'error',
        message: errorMsg,
      });
    }
  });

  // إضافة فاتورة جديدة
  router.post('/', async (req, res) => {
    try {
      const invoice = req.body;
      const result = await db.createInvoice(invoice);
      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'حدث خطأ في إنشاء الفاتورة';
      logger.error('Error creating invoice', { error: errorMsg, invoice: req.body });
      res.status(400).json({
        status: 'error',
        message: errorMsg,
      });
    }
  });

  // الحصول على فاتورة محددة
  router.get('/:id', async (req, res) => {
    try {
      const invoice = await db.getInvoiceById(req.params.id);
      if (!invoice) {
        return res.status(404).json({
          status: 'error',
          message: 'الفاتورة غير موجودة',
        });
      }
      return res.json({
        status: 'success',
        data: invoice,
      });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'حدث خطأ غير متوقع';
      logger.error('Error fetching invoice', { error: errorMsg, invoiceId: req.params.id });
      return res.status(500).json({
        status: 'error',
        message: errorMsg,
      });
    }
  });

  // تحديث فاتورة
  router.put('/:id', async (req, res) => {
    try {
      const updates = req.body;
      const result = await db.updateInvoice(req.params.id, updates);
      res.json({
        status: 'success',
        data: result,
      });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'حدث خطأ في تحديث الفاتورة';
      logger.error('Error updating invoice', { error: errorMsg, invoiceId: req.params.id });
      res.status(400).json({
        status: 'error',
        message: errorMsg,
      });
    }
  });

  // إلغاء فاتورة
  router.delete('/:id', async (req, res) => {
    try {
      await db.cancelInvoice(req.params.id);
      res.json({
        status: 'success',
        message: 'تم إلغاء الفاتورة بنجاح',
      });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'حدث خطأ في إلغاء الفاتورة';
      logger.error('Error canceling invoice', { error: errorMsg, invoiceId: req.params.id });
      res.status(400).json({
        status: 'error',
        message: errorMsg,
      });
    }
  });

  // الحصول على حالة الفاتورة
  router.get('/:id/status', async (req, res) => {
    try {
      const status = await db.getInvoiceStatus(req.params.id);
      res.json({
        status: 'success',
        data: status,
      });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'حدث خطأ في استعلام حالة الفاتورة';
      logger.error('Error getting invoice status', { error: errorMsg, invoiceId: req.params.id });
      res.status(500).json({
        status: 'error',
        message: errorMsg,
      });
    }
  });

  // إعادة إرسال فاتورة
  router.post('/:id/resend', async (req, res) => {
    try {
      const result = await db.resendInvoice(req.params.id);
      res.json({
        status: 'success',
        data: result,
      });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : 'حدث خطأ في إعادة إرسال الفاتورة';
      logger.error('Error resending invoice', { error: errorMsg, invoiceId: req.params.id });
      res.status(500).json({
        status: 'error',
        message: errorMsg,
      });
    }
  });

  return router;
}