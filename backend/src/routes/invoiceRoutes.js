"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var invoiceController = require("../controllers/invoiceController");
var authMiddleware_1 = require("../middlewares/authMiddleware");
var trialMiddleware_1 = require("../middlewares/trialMiddleware");
var router = (0, express_1.Router)();
/**
 * @route   POST /api/invoices
 * @desc    Create a new invoice
 * @access  Private
 */
router.post('/', authMiddleware_1.authenticate, invoiceController.createInvoice);
/**
 * @route   POST /api/invoices/:invoiceId/submit
 * @desc    Submit invoice to ETA
 * @access  Private
 */
router.post('/:invoiceId/submit', authMiddleware_1.authenticate, trialMiddleware_1.checkTrialLimit, invoiceController.submitInvoice);
/**
 * @route   GET /api/invoices/:invoiceId
 * @desc    Get invoice details
 * @access  Private
 */
router.get('/:invoiceId', authMiddleware_1.authenticate, invoiceController.getInvoice);
/**
 * @route   GET /api/invoices
 * @desc    List all invoices for company
 * @access  Private
 */
router.get('/', authMiddleware_1.authenticate, invoiceController.listInvoices);
exports.default = router;
