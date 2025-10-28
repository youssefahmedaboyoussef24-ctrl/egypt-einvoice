"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationService = void 0;
var ajv_1 = require("ajv");
var ajv_formats_1 = require("ajv-formats");
var ajv_errors_1 = require("ajv-errors");
var logger_1 = require("../config/logger");
/**
 * خدمة للتحقق من صحة البيانات باستخدام JSON Schema
 */
var ValidationService = /** @class */ (function () {
    function ValidationService() {
        this.validator = new ajv_1.default({
            allErrors: true, // إظهار جميع الأخطاء وليس فقط الأول
            verbose: true, // معلومات تفصيلية عن الأخطاء
            $data: true, // دعم التحقق المعتمد على البيانات
            messages: true, // رسائل خطأ مخصصة
            strict: false // السماح بخيارات إضافية في المخطط
        });
        // إضافة التنسيقات القياسية
        (0, ajv_formats_1.default)(this.validator);
        // إضافة دعم رسائل الخطأ المخصصة
        (0, ajv_errors_1.default)(this.validator);
        // تهيئة مخططات التحقق
        this.schemas = new Map();
        this.initializeSchemas();
    }
    ValidationService.getInstance = function () {
        if (!ValidationService.instance) {
            ValidationService.instance = new ValidationService();
        }
        return ValidationService.instance;
    };
    /**
     * التحقق من صحة البيانات باستخدام مخطط محدد
     */
    ValidationService.prototype.validate = function (data, schemaName) {
        var schema = this.schemas.get(schemaName);
        if (!schema) {
            throw new Error("Schema not found: ".concat(schemaName));
        }
        var validate = this.validator.compile(schema);
        var isValid = validate(data);
        if (!isValid) {
            var errors = this.formatErrors(validate.errors || []);
            logger_1.default.warn('Validation failed', {
                schemaName: schemaName,
                errors: errors,
                data: JSON.stringify(data).substring(0, 200) + '...' // تسجيل جزء من البيانات فقط
            });
            return { isValid: isValid, errors: errors };
        }
        return { isValid: true, errors: [] };
    };
    /**
     * تنسيق رسائل الخطأ بشكل أفضل
     */
    ValidationService.prototype.formatErrors = function (errors) {
        return errors.map(function (error) {
            var field = error.instancePath || 'document';
            var message = error.message || 'Invalid value';
            // تحسين رسائل الخطأ
            switch (error.keyword) {
                case 'required':
                    return "\u0627\u0644\u062D\u0642\u0644 \"".concat(error.params.missingProperty, "\" \u0645\u0637\u0644\u0648\u0628 \u0641\u064A ").concat(field);
                case 'type':
                    return "\u0646\u0648\u0639 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0635\u062D\u064A\u062D \u0641\u064A ".concat(field, ". \u0627\u0644\u0645\u062A\u0648\u0642\u0639: ").concat(error.params.type);
                case 'format':
                    return "\u062A\u0646\u0633\u064A\u0642 ".concat(field, " \u063A\u064A\u0631 \u0635\u062D\u064A\u062D. \u0627\u0644\u0645\u062A\u0648\u0642\u0639: ").concat(error.params.format);
                case 'pattern':
                    return "\u0642\u064A\u0645\u0629 ".concat(field, " \u0644\u0627 \u062A\u062A\u0637\u0627\u0628\u0642 \u0645\u0639 \u0627\u0644\u0646\u0645\u0637 \u0627\u0644\u0645\u0637\u0644\u0648\u0628");
                case 'enum':
                    return "\u0642\u064A\u0645\u0629 ".concat(field, " \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 \u0648\u0627\u062D\u062F\u0629 \u0645\u0646: ").concat(error.params.allowedValues.join(', '));
                case 'maximum':
                case 'minimum':
                    return "\u0642\u064A\u0645\u0629 ".concat(field, " ").concat(error.message);
                default:
                    return "".concat(field, ": ").concat(message);
            }
        });
    };
    /**
     * إضافة مخطط جديد للتحقق
     */
    ValidationService.prototype.addSchema = function (name, schema) {
        this.schemas.set(name, schema);
        this.validator.addSchema(schema, name);
    };
    /**
     * تهيئة المخططات الأساسية
     */
    ValidationService.prototype.initializeSchemas = function () {
        // المخطط الأساسي للعنوان
        var addressSchema = {
            type: 'object',
            properties: {
                branchID: { type: 'string' },
                country: { type: 'string', pattern: '^[A-Z]{2}$' },
                governate: { type: 'string', minLength: 1 },
                regionCity: { type: 'string', minLength: 1 },
                street: { type: 'string', minLength: 1 },
                buildingNumber: { type: 'string' }
            },
            required: ['country', 'governate', 'regionCity', 'street'],
            additionalProperties: false
        };
        // مخطط معلومات الشركة
        var businessSchema = {
            type: 'object',
            properties: {
                type: { type: 'string', enum: ['B', 'P', 'F'] },
                id: { type: 'string', pattern: '^[0-9]{9}$' },
                name: { type: 'string', minLength: 1 },
                address: addressSchema
            },
            required: ['type', 'id', 'name', 'address'],
            additionalProperties: false
        };
        // مخطط سطر الفاتورة
        var invoiceLineSchema = {
            type: 'object',
            properties: {
                description: { type: 'string', minLength: 1 },
                itemType: { type: 'string', enum: ['GS1', 'EGS'] },
                itemCode: { type: 'string' },
                unitType: { type: 'string' },
                quantity: { type: 'number', minimum: 0 },
                unitValue: {
                    type: 'object',
                    properties: {
                        currencySold: { type: 'string', pattern: '^[A-Z]{3}$' },
                        amountEGP: { type: 'number', minimum: 0 },
                        amountSold: { type: 'number', minimum: 0 },
                        currencyExchangeRate: { type: 'number', minimum: 0 }
                    },
                    required: ['currencySold', 'amountEGP'],
                    additionalProperties: false
                },
                salesTotal: { type: 'number', minimum: 0 },
                total: { type: 'number', minimum: 0 },
                valueDifference: { type: 'number', minimum: 0 },
                taxableItems: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            taxType: { type: 'string' },
                            amount: { type: 'number', minimum: 0 },
                            subType: { type: 'string' },
                            rate: { type: 'number', minimum: 0 }
                        },
                        required: ['taxType', 'amount'],
                        additionalProperties: false
                    }
                }
            },
            required: ['description', 'quantity', 'unitValue', 'salesTotal', 'total'],
            additionalProperties: false
        };
        // مخطط الفاتورة الكامل
        var invoiceSchema = {
            type: 'object',
            properties: {
                issuer: businessSchema,
                receiver: businessSchema,
                documentType: { type: 'string', enum: ['I', 'C', 'D'] },
                documentTypeVersion: { type: 'string', pattern: '^[0-9]+\\.[0-9]+$' },
                dateTimeIssued: { type: 'string', format: 'date-time' },
                taxpayerActivityCode: { type: 'string', pattern: '^[0-9]{4}$' },
                internalId: { type: 'string', minLength: 1 },
                purchaseOrderReference: { type: 'string' },
                purchaseOrderDescription: { type: 'string' },
                salesOrderReference: { type: 'string' },
                salesOrderDescription: { type: 'string' },
                proformaInvoiceNumber: { type: 'string' },
                payment: {
                    type: 'object',
                    properties: {
                        bankName: { type: 'string' },
                        bankAddress: { type: 'string' },
                        bankAccountNo: { type: 'string' },
                        bankAccountIBAN: { type: 'string', pattern: '^[A-Z]{2}[0-9]{2}[A-Z0-9]{1,30}$' },
                        swiftCode: { type: 'string', pattern: '^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$' },
                        terms: { type: 'string' }
                    },
                    additionalProperties: false
                },
                delivery: {
                    type: 'object',
                    properties: {
                        approach: { type: 'string' },
                        packaging: { type: 'string' },
                        dateValidity: { type: 'string', format: 'date' },
                        exportPort: { type: 'string' },
                        countryOfOrigin: { type: 'string', pattern: '^[A-Z]{2}$' },
                        grossWeight: { type: 'number', minimum: 0 },
                        netWeight: { type: 'number', minimum: 0 },
                        terms: { type: 'string' }
                    },
                    additionalProperties: false
                },
                invoiceLines: {
                    type: 'array',
                    items: invoiceLineSchema,
                    minItems: 1
                },
                totalDiscountAmount: { type: 'number', minimum: 0 },
                totalSalesAmount: { type: 'number', minimum: 0 },
                netAmount: { type: 'number', minimum: 0 },
                totalAmount: { type: 'number', minimum: 0 },
                extraDiscountAmount: { type: 'number', minimum: 0 },
                totalItemsDiscountAmount: { type: 'number', minimum: 0 }
            },
            required: [
                'issuer',
                'receiver',
                'documentType',
                'documentTypeVersion',
                'dateTimeIssued',
                'taxpayerActivityCode',
                'internalId',
                'invoiceLines',
                'totalAmount'
            ],
            additionalProperties: false
        };
        // إضافة المخططات
        this.addSchema('address', addressSchema);
        this.addSchema('business', businessSchema);
        this.addSchema('invoiceLine', invoiceLineSchema);
        this.addSchema('invoice', invoiceSchema);
    };
    return ValidationService;
}());
exports.ValidationService = ValidationService;
