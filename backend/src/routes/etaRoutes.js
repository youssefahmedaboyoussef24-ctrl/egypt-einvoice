"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var etaService_1 = require("../services/etaService");
var logger_1 = require("../config/logger");
var errorHandling_1 = require("../utils/errorHandling");
var router = (0, express_1.Router)();
// Validate company, fetch token, company data, and invoices in one step
router.post('/validateCompany', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, clientId, clientSecret, tokenResponse, token, tokenExpiry, companyProfile, profileResponse, error_1, companyId, invoicesResponse, response, acceptedDocuments, firstInvoice, error_2, prisma, invoices, settings, invoices_1, error_3, axiosError, error2, errorMsg;
    var _b, _c, _d, _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                _a = req.body, clientId = _a.clientId, clientSecret = _a.clientSecret;
                if (!clientId || !clientSecret) {
                    throw new errorHandling_1.ValidationError('Client ID and Secret are required', ['clientId', 'clientSecret']);
                }
                _g.label = 1;
            case 1:
                _g.trys.push([1, 17, , 18]);
                return [4 /*yield*/, require('axios').post('https://id.eta.gov.eg/connect/token', new URLSearchParams({
                        client_id: clientId,
                        client_secret: clientSecret,
                        grant_type: 'client_credentials'
                    }), {
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                    })];
            case 2:
                tokenResponse = _g.sent();
                token = tokenResponse.data.access_token;
                tokenExpiry = new Date(Date.now() + tokenResponse.data.expires_in * 1000);
                companyProfile = null;
                _g.label = 3;
            case 3:
                _g.trys.push([3, 5, , 6]);
                return [4 /*yield*/, require('axios').get('https://api.eta.gov.eg/api/v1.0/taxpayers/me', {
                        headers: { Authorization: "Bearer ".concat(token) }
                    })];
            case 4:
                profileResponse = _g.sent();
                companyProfile = profileResponse.data;
                return [3 /*break*/, 6];
            case 5:
                error_1 = _g.sent();
                logger_1.default.debug('Failed to fetch company profile', {
                    error: error_1 instanceof Error ? error_1.message : String(error_1),
                    clientId: clientId
                });
                // We continue without company profile as it's optional
                companyProfile = null;
                return [3 /*break*/, 6];
            case 6:
                companyId = '';
                _g.label = 7;
            case 7:
                _g.trys.push([7, 9, , 10]);
                return [4 /*yield*/, require('axios').get('https://api.eta.gov.eg/api/v1.0/documentsubmissions', {
                        headers: { Authorization: "Bearer ".concat(token) }
                    })];
            case 8:
                invoicesResponse = _g.sent();
                response = invoicesResponse.data;
                acceptedDocuments = response.documents || [];
                if (acceptedDocuments.length > 0) {
                    firstInvoice = acceptedDocuments[0];
                    companyId = firstInvoice.issuerId || firstInvoice.receiverId || '';
                }
                return [3 /*break*/, 10];
            case 9:
                error_2 = _g.sent();
                logger_1.default.warn('Failed to fetch invoices', {
                    error: error_2 instanceof Error ? error_2.message : String(error_2),
                    clientId: clientId
                });
                return [3 /*break*/, 10];
            case 10:
                prisma = require('../config/dbManager').default.getInstance().getPrismaClient();
                invoices = [];
                return [4 /*yield*/, ((_c = (_b = prisma.settings) === null || _b === void 0 ? void 0 : _b.findFirst) === null || _c === void 0 ? void 0 : _c.call(_b, { where: { clientId: clientId } }))];
            case 11:
                settings = _g.sent();
                if (!settings) return [3 /*break*/, 13];
                return [4 /*yield*/, prisma.settings.update({
                        where: { id: settings.id },
                        data: {
                            clientId: clientId,
                            clientSecret: clientSecret,
                            token: token,
                            tokenExpiry: tokenExpiry,
                            companyId: companyId,
                            apiVersion: 'v1.0'
                        }
                    })];
            case 12:
                _g.sent();
                return [3 /*break*/, 16];
            case 13: return [4 /*yield*/, prisma.invoice.findMany({
                    where: { companyId: String(companyId) },
                    take: 5,
                    orderBy: { createdAt: 'desc' }
                })];
            case 14:
                invoices_1 = _g.sent();
                return [4 /*yield*/, prisma.settings.create({
                        data: {
                            clientId: clientId,
                            clientSecret: clientSecret,
                            token: token,
                            tokenExpiry: tokenExpiry,
                            companyId: companyId,
                            apiVersion: 'v1.0'
                        }
                    })];
            case 15:
                _g.sent();
                _g.label = 16;
            case 16: return [2 /*return*/, res.json({
                    success: true,
                    token: token,
                    tokenExpiry: tokenExpiry,
                    companyId: companyId,
                    companyProfile: companyProfile,
                    invoices: invoices,
                    message: 'Company validated and invoices fetched successfully.'
                })];
            case 17:
                error_3 = _g.sent();
                if (error_3 instanceof errorHandling_1.ValidationError) {
                    return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, error_3)];
                }
                axiosError = error_3;
                if (((_d = axiosError.response) === null || _d === void 0 ? void 0 : _d.status) === 401) {
                    return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, new errorHandling_1.ValidationError('Invalid client credentials', ['clientId', 'clientSecret']))];
                }
                logger_1.default.error('Error in validateCompany', {
                    error: error_3 instanceof Error ? error_3.message : String(error_3),
                    clientId: clientId
                });
                error2 = error_3;
                errorMsg = 'Unknown error';
                if (error2.response) {
                    if (error2.response.status === 403 || error2.response.status === 401) {
                        errorMsg = 'Client ID or Secret is incorrect.';
                    }
                    else if ((_e = error2.response.data) === null || _e === void 0 ? void 0 : _e.error) {
                        errorMsg = error2.response.data.error;
                    }
                    else {
                        errorMsg = ((_f = error2.response.data) === null || _f === void 0 ? void 0 : _f.message) || error2.message || errorMsg;
                    }
                }
                else {
                    errorMsg = error2.message || errorMsg;
                }
                return [2 /*return*/, res.status(400).json({ success: false, error: errorMsg })];
            case 18: return [2 /*return*/];
        }
    });
}); });
/**
 * @route   GET /api/eta/invoices
 * @desc    Fetch sent/received invoices from ETA with filtering
 * @access  Private
 */
router.get('/invoices', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var etaService, filters, result, error_4, axiosError;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                etaService = etaService_1.default.getInstance();
                filters = {
                    startDate: req.query.startDate,
                    endDate: req.query.endDate,
                    status: req.query.status,
                    documentType: req.query.documentType,
                    issuerId: req.query.issuerId,
                    receiverId: req.query.receiverId,
                    documentNumber: req.query.documentNumber,
                    page: req.query.page ? parseInt(req.query.page) : 1,
                    pageSize: req.query.pageSize ? parseInt(req.query.pageSize) : 50
                };
                return [4 /*yield*/, etaService.fetchInvoicesFromETA(filters)];
            case 1:
                result = _b.sent();
                res.json({
                    success: true,
                    data: result.documents,
                    metadata: result.metadata
                });
                return [3 /*break*/, 3];
            case 2:
                error_4 = _b.sent();
                logger_1.default.error('Error fetching invoices', {
                    error: error_4 instanceof Error ? error_4.message : String(error_4),
                    filters: req.query
                });
                axiosError = error_4;
                if (((_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.status) === 401) {
                    return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, new errorHandling_1.ValidationError('Authentication failed - invalid or expired token'))];
                }
                return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, error_4)];
            case 3: return [2 /*return*/];
        }
    });
}); });
// ...existing code...
/**
 * @route   POST /api/eta/auth/status
 * @desc    Check ETA authentication status and token validity
 * @access  Public (for debug only)
 */
router.post('/auth/status', function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var etaService, token, prisma, settings, error_5;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _c.trys.push([0, 3, , 4]);
                etaService = etaService_1.default.getInstance();
                return [4 /*yield*/, etaService.getValidToken()];
            case 1:
                token = _c.sent();
                prisma = require('../config/dbManager').default.getInstance().getPrismaClient();
                return [4 /*yield*/, ((_b = (_a = prisma.settings) === null || _a === void 0 ? void 0 : _a.findFirst) === null || _b === void 0 ? void 0 : _b.call(_a))];
            case 2:
                settings = _c.sent();
                if (settings && settings.token && settings.tokenExpiry && new Date(settings.tokenExpiry) > new Date()) {
                    return [2 /*return*/, res.json({ success: true, token: settings.token, tokenExpiry: settings.tokenExpiry, apiVersion: settings.apiVersion })];
                }
                if (token === 'NO_TOKEN_REQUIRED_V0.9') {
                    return [2 /*return*/, res.json({ success: true, token: null, tokenExpiry: null, apiVersion: 'v0.9' })];
                }
                // If no valid token
                return [2 /*return*/, res.json({ success: false, error: 'No valid token', apiVersion: settings === null || settings === void 0 ? void 0 : settings.apiVersion })];
            case 3:
                error_5 = _c.sent();
                logger_1.default.error('Error checking auth status', {
                    error: error_5 instanceof Error ? error_5.message : String(error_5)
                });
                return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, error_5)];
            case 4: return [2 /*return*/];
        }
    });
}); });
/**
 * @route   GET /api/eta/invoices/:id
 * @desc    Get detailed information for a specific invoice
 * @access  Private
 */
router.get('/invoices/:id', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var etaService, details, error_6, axiosError;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                etaService = etaService_1.default.getInstance();
                return [4 /*yield*/, etaService.getInvoiceDetails(req.params.id)];
            case 1:
                details = _b.sent();
                res.json({ success: true, data: details });
                return [3 /*break*/, 3];
            case 2:
                error_6 = _b.sent();
                logger_1.default.error('Error fetching invoice details', {
                    error: error_6 instanceof Error ? error_6.message : String(error_6),
                    invoiceId: req.params.id
                });
                axiosError = error_6;
                if (((_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.status) === 404) {
                    return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, new errorHandling_1.ValidationError("Invoice not found with ID: ".concat(req.params.id)))];
                }
                return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, error_6)];
            case 3: return [2 /*return*/];
        }
    });
}); });
/**
 * @route   GET /api/eta/invoices/:id/pdf
 * @desc    Download PDF for a specific invoice
 * @access  Private
 */
router.get('/invoices/:id/pdf', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var etaService, pdfBuffer, error_7, axiosError;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                etaService = etaService_1.default.getInstance();
                return [4 /*yield*/, etaService.downloadInvoicePDF(req.params.id)];
            case 1:
                pdfBuffer = _b.sent();
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', "attachment; filename=invoice_".concat(req.params.id, ".pdf"));
                res.send(pdfBuffer);
                return [3 /*break*/, 3];
            case 2:
                error_7 = _b.sent();
                logger_1.default.error('Error downloading invoice PDF', {
                    error: error_7 instanceof Error ? error_7.message : String(error_7),
                    invoiceId: req.params.id
                });
                axiosError = error_7;
                if (((_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.status) === 404) {
                    return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, new errorHandling_1.ValidationError("Invoice PDF not found for ID: ".concat(req.params.id)))];
                }
                return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, error_7)];
            case 3: return [2 /*return*/];
        }
    });
}); });
/**
 * @route   POST /api/eta/invoices/download-multiple
 * @desc    Download multiple invoices as ZIP
 * @access  Private
 */
router.post('/invoices/download-multiple', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var invoiceIds, etaService, zipBuffer, error_8, axiosError;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                invoiceIds = req.body.invoiceIds;
                if (!Array.isArray(invoiceIds) || invoiceIds.length === 0) {
                    throw new errorHandling_1.ValidationError('Please provide an array of invoice IDs', ['invoiceIds']);
                }
                etaService = etaService_1.default.getInstance();
                return [4 /*yield*/, etaService.downloadMultipleInvoices(invoiceIds)];
            case 1:
                zipBuffer = _b.sent();
                res.setHeader('Content-Type', 'application/zip');
                res.setHeader('Content-Disposition', 'attachment; filename=invoices.zip');
                return [2 /*return*/, res.send(zipBuffer)];
            case 2:
                error_8 = _b.sent();
                if (error_8 instanceof errorHandling_1.ValidationError) {
                    return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, error_8)];
                }
                logger_1.default.error('Error downloading multiple invoices', {
                    error: error_8 instanceof Error ? error_8.message : String(error_8),
                    invoiceIds: req.body.invoiceIds
                });
                axiosError = error_8;
                if (((_a = axiosError.response) === null || _a === void 0 ? void 0 : _a.status) === 404) {
                    return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, new errorHandling_1.ValidationError('One or more invoices not found'))];
                }
                return [2 /*return*/, (0, errorHandling_1.sendErrorResponse)(res, error_8)];
            case 3: return [2 /*return*/];
        }
    });
}); });
exports.default = router;
