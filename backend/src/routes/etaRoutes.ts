import { Router } from 'express';
import type { EtaInvoiceResponse } from '../types/eta';
import ETAService from '../services/etaService';
import logger from '../config/logger';
const router = Router();
// Validate company, fetch token, company data, and invoices in one step
router.post('/validateCompany', async (req, res) => {
  const { clientId, clientSecret } = req.body;
  if (!clientId || !clientSecret) {
    return res.status(400).json({ success: false, error: 'Client ID and Secret are required.' });
  }
  try {
    // 1. Get token from ETA
    const tokenResponse = await require('axios').post('https://id.eta.gov.eg/connect/token', new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'client_credentials'
    }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    const token = tokenResponse.data.access_token;
    const tokenExpiry = new Date(Date.now() + tokenResponse.data.expires_in * 1000);

    // 2. Fetch company profile from ETA (taxpayer info)
    let companyProfile = null;
    try {
      const profileResponse = await require('axios').get('https://api.eta.gov.eg/api/v1.0/taxpayers/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      companyProfile = profileResponse.data;
    } catch (error: unknown) {
      // ignore, not all accounts have access
      logger.debug('Failed to fetch company profile', { 
        error: error instanceof Error ? error.message : String(error)
      });
    }

    // 3. Fetch invoices
    let companyId = '';
    try {
      const invoicesResponse = await require('axios').get('https://api.eta.gov.eg/api/v1.0/documentsubmissions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const response = invoicesResponse.data as EtaInvoiceResponse;
      const acceptedDocuments = response.acceptedDocuments || [];
      if (acceptedDocuments.length > 0) {
        const firstInvoice = acceptedDocuments[0];
        companyId = firstInvoice.issuerId || firstInvoice.receiverId || '';
      }
    } catch (invErr) {
      // ignore, may be empty
    }

    // 4. Store token and info in DB (Settings table, per company)
    const prisma = require('../config/dbManager').default.getInstance().getPrismaClient();
    
    let invoices = [];
    // Update or create settings for this clientId
    let settings = await prisma.settings?.findFirst?.({ where: { clientId } });
    if (settings) {
      await prisma.settings.update({
        where: { id: settings.id },
        data: {
          clientId,
          clientSecret,
          token,
          tokenExpiry,
          companyId,
          apiVersion: 'v1.0'
        }
      });
    } else {
      const invoices = await prisma.invoice.findMany({
        where: { companyId: String(companyId) },
        take: 5,
        orderBy: { createdAt: 'desc' }
      });
      await prisma.settings.create({
        data: {
          clientId,
          clientSecret,
          token,
          tokenExpiry,
          companyId,
          apiVersion: 'v1.0'
        }
      });
    }

    return res.json({
      success: true,
      token,
      tokenExpiry,
      companyId,
      companyProfile,
      invoices,
      message: 'Company validated and invoices fetched successfully.'
    });
  } catch (error) {
    let errorMsg = 'Unknown error';
    if (error.response) {
      if (error.response.status === 403 || error.response.status === 401) {
        errorMsg = 'Client ID or Secret is incorrect.';
      } else if (error.response.data && error.response.data.error) {
        errorMsg = error.response.data.error;
      } else {
        errorMsg = error.response.data?.message || error.message;
      }
    } else {
      errorMsg = error.message;
    }
    return res.status(400).json({ success: false, error: errorMsg });
  }
});
/**
 * @route   GET /api/eta/invoices
 * @desc    Fetch sent/received invoices from ETA with filtering
 * @access  Private
 */
router.get('/invoices', async (req, res) => {
  try {
    const etaService = ETAService.getInstance();
    const filters = {
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      status: req.query.status as string,
      documentType: req.query.documentType as string,
      issuerId: req.query.issuerId as string,
      receiverId: req.query.receiverId as string,
      documentNumber: req.query.documentNumber as string,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      pageSize: req.query.pageSize ? parseInt(req.query.pageSize as string) : 50
    };

    const result = await etaService.fetchInvoicesFromETA(filters);
    res.json({ 
      success: true, 
      data: result.documents,
      metadata: result.metadata
    });
  } catch (error: any) {
    res.status(400).json({ 
      success: false, 
      error: error.message,
      details: error.response?.data
    });
  }
});

// ...existing code...

/**
 * @route   POST /api/eta/auth/status
 * @desc    Check ETA authentication status and token validity
 * @access  Public (for debug only)
 */
router.post('/auth/status', async (_req, res) => {
  try {
    const etaService = ETAService.getInstance();
    // Try to get a valid token (will not re-auth if still valid)
    const token = await (etaService as any).getValidToken();
    // For v1.0, check expiry in DB
    const prisma = require('../config/dbManager').default.getInstance().getPrismaClient();
    const settings = await prisma.settings?.findFirst?.();
    if (settings && settings.token && settings.tokenExpiry && new Date(settings.tokenExpiry) > new Date()) {
      return res.json({ success: true, token: settings.token, tokenExpiry: settings.tokenExpiry, apiVersion: settings.apiVersion });
    }
    if (token === 'NO_TOKEN_REQUIRED_V0.9') {
      return res.json({ success: true, token: null, tokenExpiry: null, apiVersion: 'v0.9' });
    }
    // If no valid token
    return res.json({ success: false, error: 'No valid token', apiVersion: settings?.apiVersion });
  } catch (err: any) {
    return res.status(400).json({ success: false, error: err.message });
  }
  // Fallback return for any unexpected code path
  // return res.status(500).json({ success: false, error: 'Unknown error' });
// ...existing code...
});

/**
 * @route   GET /api/eta/invoices/:id
 * @desc    Get detailed information for a specific invoice
 * @access  Private
 */
router.get('/invoices/:id', async (req, res) => {
  try {
    const etaService = ETAService.getInstance();
    const details = await etaService.getInvoiceDetails(req.params.id);
    res.json({ success: true, data: details });
  } catch (error: any) {
    res.status(400).json({ 
      success: false, 
      error: error.message,
      details: error.response?.data 
    });
  }
});

/**
 * @route   GET /api/eta/invoices/:id/pdf
 * @desc    Download PDF for a specific invoice
 * @access  Private
 */
router.get('/invoices/:id/pdf', async (req, res) => {
  try {
    const etaService = ETAService.getInstance();
    const pdfBuffer = await etaService.downloadInvoicePDF(req.params.id);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice_${req.params.id}.pdf`);
    res.send(pdfBuffer);
  } catch (error: any) {
    res.status(400).json({ 
      success: false, 
      error: error.message,
      details: error.response?.data 
    });
  }
});

/**
 * @route   POST /api/eta/invoices/download-multiple
 * @desc    Download multiple invoices as ZIP
 * @access  Private
 */
router.post('/invoices/download-multiple', async (req, res) => {
  try {
    const { invoiceIds } = req.body;
    if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
      return res.status(400).json({ success: false, error: 'Please provide an array of invoice IDs' });
    }
    const etaService = ETAService.getInstance();
    const zipBuffer = await etaService.downloadMultipleInvoices(invoiceIds);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename=invoices.zip');
    return res.send(zipBuffer);
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message, details: error.response?.data });
  }
});

export default router;
