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
exports.PDFService = void 0;
var pdfkit_1 = require("pdfkit");
var formatters_1 = require("../utils/formatters");
var fs_1 = require("fs");
var path_1 = require("path");
var os_1 = require("os");
var PDFService = /** @class */ (function () {
    function PDFService() {
    }
    PDFService.getInstance = function () {
        if (!PDFService.instance) {
            PDFService.instance = new PDFService();
        }
        return PDFService.instance;
    };
    PDFService.prototype.generateInvoicePDF = function (invoice) {
        return __awaiter(this, void 0, void 0, function () {
            var doc, outputPath;
            return __generator(this, function (_a) {
                doc = new pdfkit_1.default({ size: 'A4', margin: 50 });
                // تعيين الخط العربي
                doc.registerFont('Cairo', path_1.default.join(__dirname, '../../assets/fonts/Cairo-Regular.ttf'));
                doc.font('Cairo');
                // إضافة معلومات الفاتورة
                doc.fontSize(25).text('فاتورة ضريبية', { align: 'right' });
                doc.moveDown();
                // معلومات الفاتورة الأساسية
                doc.fontSize(12);
                doc.text("\u0631\u0642\u0645 \u0627\u0644\u0641\u0627\u062A\u0648\u0631\u0629: ".concat(invoice.id), { align: 'right' });
                doc.text("\u0627\u0644\u062A\u0627\u0631\u064A\u062E: ".concat(new Date(invoice.issueDate).toLocaleDateString('ar-EG')), { align: 'right' });
                if ('customerName' in invoice) {
                    doc.text("\u0627\u0644\u0639\u0645\u064A\u0644: ".concat(invoice.customerName), { align: 'right' });
                }
                else {
                    doc.text("\u0627\u0644\u0645\u0648\u0631\u062F: ".concat(invoice.supplierName), { align: 'right' });
                }
                doc.moveDown();
                // جدول تفاصيل الفاتورة
                if ('lineItems' in invoice) {
                    this.drawTable(doc, invoice.lineItems);
                }
                // المجموع
                doc.moveDown();
                doc.fontSize(14);
                doc.text("\u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A: ".concat((0, formatters_1.formatCurrency)(invoice.totalAmount)), { align: 'right' });
                outputPath = path_1.default.join(os_1.default.tmpdir(), "invoice-".concat(invoice.id, ".pdf"));
                doc.pipe(fs_1.default.createWriteStream(outputPath));
                doc.end();
                return [2 /*return*/, new Promise(function (resolve) {
                        doc.on('end', function () {
                            resolve(outputPath);
                        });
                    })];
            });
        });
    };
    PDFService.prototype.drawTable = function (doc, items) {
        var startX = 50;
        var startY = doc.y;
        var rowHeight = 30;
        var colWidth = (doc.page.width - 100) / 5;
        // رسم رؤوس الأعمدة
        doc.fontSize(10);
        ['الوصف', 'الكمية', 'السعر', 'الضريبة', 'الإجمالي'].forEach(function (header, i) {
            doc.text(header, startX + (i * colWidth), startY, {
                width: colWidth,
                align: 'right'
            });
        });
        startY += rowHeight;
        // رسم البيانات
        items.forEach(function (item) {
            doc.text(item.description, startX, startY, { width: colWidth, align: 'right' });
            doc.text(item.quantity.toString(), startX + colWidth, startY, { width: colWidth, align: 'right' });
            doc.text((0, formatters_1.formatCurrency)(item.unitPrice), startX + (2 * colWidth), startY, { width: colWidth, align: 'right' });
            doc.text("".concat((item.taxRate * 100).toFixed(0), "%"), startX + (3 * colWidth), startY, { width: colWidth, align: 'right' });
            doc.text((0, formatters_1.formatCurrency)(item.quantity * item.unitPrice * (1 + item.taxRate)), startX + (4 * colWidth), startY, { width: colWidth, align: 'right' });
            startY += rowHeight;
        });
    };
    PDFService.instance = null;
    return PDFService;
}());
exports.PDFService = PDFService;
exports.default = PDFService;
