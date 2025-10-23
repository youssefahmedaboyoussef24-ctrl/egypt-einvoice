import { Router } from 'express';
import * as invoiceController from '../controllers/invoiceController';
import { authenticate } from '../middlewares/authMiddleware';
import { checkTrialLimit } from '../middlewares/trialMiddleware';

const router = Router();

/**
 * @route   POST /api/invoices
 * @desc    Create a new invoice
 * @access  Private
 */
router.post('/', authenticate, invoiceController.createInvoice);

/**
 * @route   POST /api/invoices/:invoiceId/submit
 * @desc    Submit invoice to ETA
 * @access  Private
 */
router.post('/:invoiceId/submit', authenticate, checkTrialLimit, invoiceController.submitInvoice);

/**
 * @route   GET /api/invoices/:invoiceId
 * @desc    Get invoice details
 * @access  Private
 */
router.get('/:invoiceId', authenticate, invoiceController.getInvoice);

/**
 * @route   GET /api/invoices
 * @desc    List all invoices for company
 * @access  Private
 */
router.get('/', authenticate, invoiceController.listInvoices);

export default router;