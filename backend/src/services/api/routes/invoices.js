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
exports.default = invoicesRouter;
var express_1 = require("express");
var logger_1 = require("../../../config/logger");
function invoicesRouter(db) {
    var _this = this;
    var router = express_1.default.Router();
    // الحصول على قائمة الفواتير
    router.get('/', function (req, res) { return __awaiter(_this, void 0, void 0, function () {
        var filters, invoices, error_1, errorMsg;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    filters = req.query;
                    return [4 /*yield*/, db.getInvoices(filters)];
                case 1:
                    invoices = _a.sent();
                    res.json({
                        status: 'success',
                        data: invoices,
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _a.sent();
                    errorMsg = error_1 instanceof Error ? error_1.message : 'حدث خطأ غير متوقع';
                    logger_1.default.error('Error fetching invoices', { error: errorMsg });
                    res.status(500).json({
                        status: 'error',
                        message: errorMsg,
                    });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); });
    // إضافة فاتورة جديدة
    router.post('/', function (req, res) { return __awaiter(_this, void 0, void 0, function () {
        var invoice, result, error_2, errorMsg;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    invoice = req.body;
                    return [4 /*yield*/, db.createInvoice(invoice)];
                case 1:
                    result = _a.sent();
                    res.status(201).json({
                        status: 'success',
                        data: result,
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    errorMsg = error_2 instanceof Error ? error_2.message : 'حدث خطأ في إنشاء الفاتورة';
                    logger_1.default.error('Error creating invoice', { error: errorMsg, invoice: req.body });
                    res.status(400).json({
                        status: 'error',
                        message: errorMsg,
                    });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); });
    // الحصول على فاتورة محددة
    router.get('/:id', function (req, res) { return __awaiter(_this, void 0, void 0, function () {
        var invoice, error_3, errorMsg;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, db.getInvoiceById(req.params.id)];
                case 1:
                    invoice = _a.sent();
                    if (!invoice) {
                        return [2 /*return*/, res.status(404).json({
                                status: 'error',
                                message: 'الفاتورة غير موجودة',
                            })];
                    }
                    return [2 /*return*/, res.json({
                            status: 'success',
                            data: invoice,
                        })];
                case 2:
                    error_3 = _a.sent();
                    errorMsg = error_3 instanceof Error ? error_3.message : 'حدث خطأ غير متوقع';
                    logger_1.default.error('Error fetching invoice', { error: errorMsg, invoiceId: req.params.id });
                    return [2 /*return*/, res.status(500).json({
                            status: 'error',
                            message: errorMsg,
                        })];
                case 3: return [2 /*return*/];
            }
        });
    }); });
    // تحديث فاتورة
    router.put('/:id', function (req, res) { return __awaiter(_this, void 0, void 0, function () {
        var updates, result, error_4, errorMsg;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    updates = req.body;
                    return [4 /*yield*/, db.updateInvoice(req.params.id, updates)];
                case 1:
                    result = _a.sent();
                    res.json({
                        status: 'success',
                        data: result,
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_4 = _a.sent();
                    errorMsg = error_4 instanceof Error ? error_4.message : 'حدث خطأ في تحديث الفاتورة';
                    logger_1.default.error('Error updating invoice', { error: errorMsg, invoiceId: req.params.id });
                    res.status(400).json({
                        status: 'error',
                        message: errorMsg,
                    });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); });
    // إلغاء فاتورة
    router.delete('/:id', function (req, res) { return __awaiter(_this, void 0, void 0, function () {
        var error_5, errorMsg;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, db.cancelInvoice(req.params.id)];
                case 1:
                    _a.sent();
                    res.json({
                        status: 'success',
                        message: 'تم إلغاء الفاتورة بنجاح',
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_5 = _a.sent();
                    errorMsg = error_5 instanceof Error ? error_5.message : 'حدث خطأ في إلغاء الفاتورة';
                    logger_1.default.error('Error canceling invoice', { error: errorMsg, invoiceId: req.params.id });
                    res.status(400).json({
                        status: 'error',
                        message: errorMsg,
                    });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); });
    // الحصول على حالة الفاتورة
    router.get('/:id/status', function (req, res) { return __awaiter(_this, void 0, void 0, function () {
        var status_1, error_6, errorMsg;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, db.getInvoiceStatus(req.params.id)];
                case 1:
                    status_1 = _a.sent();
                    res.json({
                        status: 'success',
                        data: status_1,
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_6 = _a.sent();
                    errorMsg = error_6 instanceof Error ? error_6.message : 'حدث خطأ في استعلام حالة الفاتورة';
                    logger_1.default.error('Error getting invoice status', { error: errorMsg, invoiceId: req.params.id });
                    res.status(500).json({
                        status: 'error',
                        message: errorMsg,
                    });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); });
    // إعادة إرسال فاتورة
    router.post('/:id/resend', function (req, res) { return __awaiter(_this, void 0, void 0, function () {
        var result, error_7, errorMsg;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, db.resendInvoice(req.params.id)];
                case 1:
                    result = _a.sent();
                    res.json({
                        status: 'success',
                        data: result,
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_7 = _a.sent();
                    errorMsg = error_7 instanceof Error ? error_7.message : 'حدث خطأ في إعادة إرسال الفاتورة';
                    logger_1.default.error('Error resending invoice', { error: errorMsg, invoiceId: req.params.id });
                    res.status(500).json({
                        status: 'error',
                        message: errorMsg,
                    });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); });
    return router;
}
