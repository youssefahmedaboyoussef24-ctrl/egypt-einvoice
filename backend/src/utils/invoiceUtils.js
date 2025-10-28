"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateETAJson = exports.generateInvoiceNumber = exports.calculateTotals = exports.createInvoiceSchema = exports.invoiceItemSchema = void 0;
var zod_1 = require("zod");
// Invoice item schema
exports.invoiceItemSchema = zod_1.z.object({
    description: zod_1.z.string(),
    quantity: zod_1.z.number().positive(),
    unitPrice: zod_1.z.number().positive(),
    discount: zod_1.z.number().min(0).default(0),
    taxRate: zod_1.z.number().min(0).max(100).default(14), // Default Egyptian VAT rate
    total: zod_1.z.number().positive()
});
// Invoice schema
exports.createInvoiceSchema = zod_1.z.object({
    customerName: zod_1.z.string(),
    customerTaxNumber: zod_1.z.string(),
    customerAddress: zod_1.z.string(),
    issueDate: zod_1.z.string().transform(function (str) { return new Date(str); }),
    dueDate: zod_1.z.string().transform(function (str) { return new Date(str); }),
    items: zod_1.z.array(exports.invoiceItemSchema),
    notes: zod_1.z.string().optional()
});
// Calculate invoice totals
var calculateTotals = function (items) {
    return items.reduce(function (acc, item) {
        var itemTotal = item.quantity * item.unitPrice * (1 - item.discount / 100);
        var itemVAT = itemTotal * (item.taxRate / 100);
        return {
            subTotal: acc.subTotal + itemTotal,
            totalVAT: acc.totalVAT + itemVAT,
            total: acc.total + itemTotal + itemVAT
        };
    }, { subTotal: 0, totalVAT: 0, total: 0 });
};
exports.calculateTotals = calculateTotals;
// Generate invoice number
var generateInvoiceNumber = function (companyId, date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return "INV-".concat(companyId, "-").concat(year).concat(month, "-").concat(random);
};
exports.generateInvoiceNumber = generateInvoiceNumber;
// Generate ETA compatible JSON
var generateETAJson = function (invoice, company) {
    return {
        issuer: {
            address: company.address,
            type: "B",
            id: company.taxNumber,
            name: company.name
        },
        receiver: {
            address: invoice.customerAddress,
            type: "B",
            id: invoice.customerTaxNumber,
            name: invoice.customerName
        },
        documentType: "I",
        documentTypeVersion: "1.0",
        dateTimeIssued: invoice.issueDate.toISOString(),
        taxpayerActivityCode: "1234", // Should be configured per company
        internalId: invoice.invoiceNumber,
        invoiceLines: invoice.items.map(function (item, index) { return ({
            description: item.description,
            itemType: "GS1",
            itemCode: "".concat(index + 1),
            unitType: "EA",
            quantity: item.quantity,
            unitValue: {
                amountEGP: item.unitPrice,
                currencySold: "EGP",
                currencyExchangeRate: 1
            },
            salesTotal: item.quantity * item.unitPrice,
            discount: {
                rate: item.discount,
                amount: (item.quantity * item.unitPrice * item.discount) / 100
            },
            taxableItems: [{
                    taxType: "T1",
                    amount: (item.quantity * item.unitPrice * item.taxRate) / 100,
                    subType: "V009",
                    rate: item.taxRate
                }],
            total: item.total
        }); }),
        totalSalesAmount: invoice.subTotal,
        totalDiscountAmount: invoice.items.reduce(function (acc, item) {
            return acc + (item.quantity * item.unitPrice * item.discount) / 100;
        }, 0),
        netAmount: invoice.subTotal,
        taxTotals: [{
                taxType: "T1",
                amount: invoice.totalVAT
            }],
        totalAmount: invoice.total
    };
};
exports.generateETAJson = generateETAJson;
