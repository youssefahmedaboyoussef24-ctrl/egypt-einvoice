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
exports.listInvoices = exports.getInvoice = exports.submitInvoice = exports.createInvoice = void 0;
var dbManager_1 = require("../config/dbManager");
var invoiceUtils_1 = require("../utils/invoiceUtils");
// ...existing code...
/**
 * Create new invoice controller
 * تحكم إنشاء فاتورة جديدة
 */
var createInvoice = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var companyId, data, totals, invoiceNumber, prisma, company, invoice, error_1;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 3, , 4]);
                companyId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                data = invoiceUtils_1.createInvoiceSchema.parse(req.body);
                totals = (0, invoiceUtils_1.calculateTotals)(data.items);
                invoiceNumber = (0, invoiceUtils_1.generateInvoiceNumber)(companyId, data.issueDate);
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.company.findUnique({
                        where: { id: companyId }
                    })];
            case 1:
                company = _b.sent();
                if (!company) {
                    return [2 /*return*/, res.status(404).json({
                            success: false,
                            message: 'Company not found'
                        })];
                }
                return [4 /*yield*/, prisma.invoice.create({
                        data: {
                            invoiceNumber: invoiceNumber,
                            issueDate: data.issueDate,
                            totalAmount: totals.total,
                            vatAmount: totals.totalVAT,
                            status: 'DRAFT',
                            companyId: companyId
                            // If you need to store extra data, use 'content' or another schema field
                        }
                    })];
            case 2:
                invoice = _b.sent();
                return [2 /*return*/, res.status(201).json({
                        success: true,
                        message: 'Invoice created successfully',
                        data: invoice
                    })];
            case 3:
                error_1 = _b.sent();
                return [2 /*return*/, res.status(500).json({ success: false, message: error_1.message || 'Internal server error' })];
            case 4: return [2 /*return*/];
        }
    });
}); };
exports.createInvoice = createInvoice;
/**
 * Submit invoice to ETA controller
 * تحكم إرسال الفاتورة إلى منظومة الضرائب
 */
var submitInvoice = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var invoiceId, companyId, prisma, _a, invoice, company, updatedInvoice, error_2;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _c.trys.push([0, 3, , 4]);
                invoiceId = req.params.invoiceId;
                companyId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, Promise.all([
                        prisma.invoice.findUnique({ where: { id: Number(invoiceId) } }),
                        prisma.company.findUnique({ where: { id: companyId } })
                    ])];
            case 1:
                _a = _c.sent(), invoice = _a[0], company = _a[1];
                if (!invoice) {
                    return [2 /*return*/, res.status(404).json({
                            success: false,
                            message: 'Invoice not found'
                        })];
                }
                if (!company) {
                    return [2 /*return*/, res.status(404).json({
                            success: false,
                            message: 'Company not found'
                        })];
                }
                return [4 /*yield*/, prisma.invoice.update({
                        where: { id: Number(invoiceId) },
                        data: {
                            status: 'SUBMITTED'
                        }
                    })];
            case 2:
                updatedInvoice = _c.sent();
                return [2 /*return*/, res.json({
                        success: true,
                        message: 'Invoice submitted to ETA successfully',
                        data: updatedInvoice
                    })];
            case 3:
                error_2 = _c.sent();
                return [2 /*return*/, res.status(500).json({ success: false, message: error_2.message || 'Internal server error' })];
            case 4: return [2 /*return*/];
        }
    });
}); };
exports.submitInvoice = submitInvoice;
/**
 * Get invoice details controller
 * تحكم الحصول على تفاصيل الفاتورة
 */
var getInvoice = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var invoiceId, companyId, prisma, invoice, error_3;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                invoiceId = req.params.invoiceId;
                companyId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.invoice.findFirst({
                        where: {
                            id: Number(invoiceId),
                            companyId: companyId
                        }
                    })];
            case 1:
                invoice = _b.sent();
                if (!invoice) {
                    return [2 /*return*/, res.status(404).json({
                            success: false,
                            message: 'Invoice not found'
                        })];
                }
                return [2 /*return*/, res.json({
                        success: true,
                        data: invoice
                    })];
            case 2:
                error_3 = _b.sent();
                return [2 /*return*/, res.status(500).json({ success: false, message: error_3.message || 'Internal server error' })];
            case 3: return [2 /*return*/];
        }
    });
}); };
exports.getInvoice = getInvoice;
/**
 * List company invoices controller
 * تحكم عرض قائمة فواتير الشركة
 */
var listInvoices = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var companyId, prisma, invoices, error_4;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 2, , 3]);
                companyId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.companyId;
                if (!companyId) {
                    return [2 /*return*/, res.status(400).json({
                            success: false,
                            message: 'No company associated with user'
                        })];
                }
                prisma = dbManager_1.default.getInstance().getPrismaClient();
                return [4 /*yield*/, prisma.invoice.findMany({
                        where: { companyId: companyId },
                        orderBy: { issueDate: 'desc' }
                    })];
            case 1:
                invoices = _b.sent();
                return [2 /*return*/, res.json({
                        success: true,
                        data: invoices
                    })];
            case 2:
                error_4 = _b.sent();
                return [2 /*return*/, res.status(500).json({ success: false, message: error_4.message || 'Internal server error' })];
            case 3: return [2 /*return*/, res.status(500).json({ success: false, message: 'Unknown error' })];
        }
    });
}); };
exports.listInvoices = listInvoices;
