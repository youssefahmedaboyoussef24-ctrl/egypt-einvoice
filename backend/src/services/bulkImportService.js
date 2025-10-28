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
exports.BulkImportService = void 0;
var xlsx_1 = require("xlsx");
var validators_1 = require("../utils/validators");
var DatabaseManager_1 = require("../database/DatabaseManager");
var BulkImportService = /** @class */ (function () {
    function BulkImportService() {
    }
    BulkImportService.getInstance = function () {
        if (!BulkImportService.instance) {
            BulkImportService.instance = new BulkImportService();
        }
        return BulkImportService.instance;
    };
    BulkImportService.prototype.parseExcelFile = function (filePath) {
        return __awaiter(this, void 0, void 0, function () {
            var workbook, invoicesSheet, itemsSheet, invoicesData, itemsData, invoiceMap, _i, invoicesData_1, row, invoice, _a, itemsData_1, row, invoice, line, _b, _c, invoice, error_1;
            var _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        _e.trys.push([0, 5, , 6]);
                        workbook = (0, xlsx_1.parse)(filePath);
                        invoicesSheet = workbook.Sheets[workbook.SheetNames[0]];
                        itemsSheet = workbook.Sheets[workbook.SheetNames[1]];
                        invoicesData = xlsx_1.parse.utils.sheet_to_json(invoicesSheet);
                        itemsData = xlsx_1.parse.utils.sheet_to_json(itemsSheet);
                        invoiceMap = new Map();
                        _i = 0, invoicesData_1 = invoicesData;
                        _e.label = 1;
                    case 1:
                        if (!(_i < invoicesData_1.length)) return [3 /*break*/, 4];
                        row = invoicesData_1[_i];
                        if (!this.validateInvoiceData(row)) {
                            throw new Error("\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629 \u0641\u064A \u0627\u0644\u0641\u0627\u062A\u0648\u0631\u0629 \u0631\u0642\u0645 ".concat(row['الرقم الداخلي للفاتورة']));
                        }
                        _d = {};
                        return [4 /*yield*/, this.getIssuerData()];
                    case 2:
                        invoice = (_d.issuer = _e.sent(),
                            _d.receiver = {
                                type: row['نوع المتلقي'],
                                id: row['الرقم الضريبي للمتلقي'],
                                name: row['اسم المتلقي'],
                                address: {
                                    country: 'EG',
                                    governate: row['عنوان المتلقي - المحافظة'],
                                    regionCity: row['عنوان المتلقي - المدينة'],
                                    street: row['عنوان المتلقي - الشارع'],
                                    buildingNumber: row['عنوان المتلقي - رقم المبنى']
                                }
                            },
                            _d.documentType = row['نوع المستند'],
                            _d.documentTypeVersion = '1.0',
                            _d.dateTimeIssued = this.formatDateTime(row['تاريخ إصدار الفاتورة']),
                            _d.taxpayerActivityCode = row['كود النشاط الضريبي'],
                            _d.internalID = row['الرقم الداخلي للفاتورة'],
                            _d.purchaseOrderReference = row['رقم أمر الشراء'],
                            _d.invoiceLines = [],
                            _d.totalSalesAmount = 0,
                            _d.netAmount = 0,
                            _d.totalAmount = 0,
                            _d.signatures = [],
                            _d.taxTotals = [],
                            _d);
                        invoiceMap.set(invoice.internalID, invoice);
                        _e.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4:
                        // معالجة بيانات الأصناف
                        for (_a = 0, itemsData_1 = itemsData; _a < itemsData_1.length; _a++) {
                            row = itemsData_1[_a];
                            invoice = invoiceMap.get(row['الرقم الداخلي للفاتورة']);
                            if (!invoice)
                                continue;
                            line = this.createInvoiceLine(row);
                            invoice.invoiceLines.push(line);
                        }
                        // حساب المجاميع لكل فاتورة
                        for (_b = 0, _c = invoiceMap.values(); _b < _c.length; _b++) {
                            invoice = _c[_b];
                            this.calculateTotals(invoice);
                        }
                        return [2 /*return*/, Array.from(invoiceMap.values())];
                    case 5:
                        error_1 = _e.sent();
                        console.error('Error parsing Excel file:', error_1);
                        throw new Error('فشل في قراءة ملف الإكسيل. تأكد من تنسيق الملف واتباع النموذج المطلوب.');
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    BulkImportService.prototype.formatDateTime = function (dateStr) {
        try {
            var date = new Date(dateStr);
            return date.toISOString();
        }
        catch (_a) {
            throw new Error('تنسيق التاريخ غير صحيح');
        }
    };
    BulkImportService.prototype.getIssuerData = function () {
        return __awaiter(this, void 0, void 0, function () {
            var prisma, settings;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        prisma = DatabaseManager_1.default.getInstance().getPrismaClient();
                        return [4 /*yield*/, prisma.settings.findFirst()];
                    case 1:
                        settings = _a.sent();
                        if (!(settings === null || settings === void 0 ? void 0 : settings.companyInfo)) {
                            throw new Error('لم يتم العثور على بيانات الشركة');
                        }
                        return [2 /*return*/, settings.companyInfo];
                }
            });
        });
    };
    BulkImportService.prototype.validateInvoiceData = function (row) {
        // التحقق من وجود البيانات الإلزامية
        var required = [
            'الرقم الداخلي للفاتورة',
            'تاريخ إصدار الفاتورة',
            'نوع المستند',
            'كود النشاط الضريبي',
            'الرقم الضريبي للمتلقي',
            'اسم المتلقي',
            'نوع المتلقي',
            'عنوان المتلقي - المحافظة',
            'عنوان المتلقي - المدينة',
            'عنوان المتلقي - الشارع',
            'عنوان المتلقي - رقم المبنى'
        ];
        if (!required.every(function (field) { return row[field]; })) {
            return false;
        }
        // التحقق من صحة الرقم الضريبي
        if (!(0, validators_1.validateTaxpayerId)(row['الرقم الضريبي للمتلقي'])) {
            return false;
        }
        // التحقق من نوع المستند
        if (!['I', 'C', 'D'].includes(row['نوع المستند'])) {
            return false;
        }
        // التحقق من نوع المتلقي
        if (!['B', 'P', 'F'].includes(row['نوع المتلقي'])) {
            return false;
        }
        return true;
    };
    BulkImportService.prototype.createInvoiceLine = function (row) {
        var unitPrice = Number(row['سعر الوحدة']);
        var quantity = Number(row['الكمية']);
        var salesTotal = unitPrice * quantity;
        var discountRate = row['نسبة الخصم'] ? Number(row['نسبة الخصم']) : 0;
        var discountAmount = row['قيمة الخصم'] ? Number(row['قيمة الخصم']) : (salesTotal * discountRate / 100);
        var netTotal = salesTotal - discountAmount;
        var taxRate = Number(row['نسبة الضريبة']);
        var taxAmount = netTotal * (taxRate / 100);
        return {
            description: row['وصف الصنف'],
            itemType: 'GS1',
            itemCode: row['كود الصنف'],
            unitType: row['نوع الوحدة'],
            quantity: quantity,
            unitValue: {
                currencySold: 'EGP',
                amountEGP: unitPrice
            },
            salesTotal: salesTotal,
            total: netTotal + taxAmount,
            valueDifference: 0,
            totalTaxableFees: 0,
            netTotal: netTotal,
            discount: discountRate > 0 ? {
                rate: discountRate,
                amount: discountAmount
            } : undefined,
            taxableItems: [{
                    taxType: row['نوع الضريبة'],
                    amount: taxAmount,
                    subType: row['نوع الضريبة'] === 'T1' ? 'V009' : 'T2',
                    rate: taxRate
                }],
            internalCode: row['كود الصنف']
        };
    };
    BulkImportService.prototype.calculateTotals = function (invoice) {
        var _a;
        var totalSalesAmount = 0;
        var totalDiscountAmount = 0;
        var netAmount = 0;
        var taxTotals = new Map();
        for (var _i = 0, _b = invoice.invoiceLines; _i < _b.length; _i++) {
            var line = _b[_i];
            totalSalesAmount += line.salesTotal;
            totalDiscountAmount += ((_a = line.discount) === null || _a === void 0 ? void 0 : _a.amount) || 0;
            netAmount += line.netTotal;
            for (var _c = 0, _d = line.taxableItems; _c < _d.length; _c++) {
                var tax = _d[_c];
                var current = taxTotals.get(tax.taxType) || 0;
                taxTotals.set(tax.taxType, current + tax.amount);
            }
        }
        invoice.totalSalesAmount = totalSalesAmount;
        invoice.totalDiscountAmount = totalDiscountAmount;
        invoice.netAmount = netAmount;
        invoice.totalAmount = netAmount + Array.from(taxTotals.values()).reduce(function (sum, val) { return sum + val; }, 0);
        invoice.taxTotals = Array.from(taxTotals.entries()).map(function (_a) {
            var taxType = _a[0], amount = _a[1];
            return ({
                taxType: taxType,
                amount: amount
            });
        });
    };
    BulkImportService.instance = null;
    return BulkImportService;
}());
exports.BulkImportService = BulkImportService;
exports.default = BulkImportService;
