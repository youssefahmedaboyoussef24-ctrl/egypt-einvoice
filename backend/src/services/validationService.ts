import { JSONSchema7 } from 'json-schema';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import ajvErrors from 'ajv-errors';
import logger from '../config/logger';

/**
 * خدمة للتحقق من صحة البيانات باستخدام JSON Schema
 */
export class ValidationService {
  private static instance: ValidationService;
  private validator: Ajv;
  private schemas: Map<string, JSONSchema7>;

  private constructor() {
    this.validator = new Ajv({
      allErrors: true,          // إظهار جميع الأخطاء وليس فقط الأول
      verbose: true,            // معلومات تفصيلية عن الأخطاء
      $data: true,             // دعم التحقق المعتمد على البيانات
      messages: true,          // رسائل خطأ مخصصة
      strict: false            // السماح بخيارات إضافية في المخطط
    });

    // إضافة التنسيقات القياسية
    addFormats(this.validator);
    // إضافة دعم رسائل الخطأ المخصصة
    ajvErrors(this.validator);

    // تهيئة مخططات التحقق
    this.schemas = new Map();
    this.initializeSchemas();
  }

  public static getInstance(): ValidationService {
    if (!ValidationService.instance) {
      ValidationService.instance = new ValidationService();
    }
    return ValidationService.instance;
  }

  /**
   * التحقق من صحة البيانات باستخدام مخطط محدد
   */
  public validate(data: any, schemaName: string): { isValid: boolean; errors: string[] } {
    const schema = this.schemas.get(schemaName);
    if (!schema) {
      throw new Error(`Schema not found: ${schemaName}`);
    }

    const validate = this.validator.compile(schema);
    const isValid = validate(data);

    if (!isValid) {
      const errors = this.formatErrors(validate.errors || []);
      logger.warn('Validation failed', {
        schemaName,
        errors,
        data: JSON.stringify(data).substring(0, 200) + '...' // تسجيل جزء من البيانات فقط
      });
      return { isValid, errors };
    }

    return { isValid: true, errors: [] };
  }

  /**
   * تنسيق رسائل الخطأ بشكل أفضل
   */
  private formatErrors(errors: any[]): string[] {
    return errors.map(error => {
      const field = error.instancePath || 'document';
      const message = error.message || 'Invalid value';
      
      // تحسين رسائل الخطأ
      switch (error.keyword) {
        case 'required':
          return `الحقل "${error.params.missingProperty}" مطلوب في ${field}`;
        case 'type':
          return `نوع البيانات غير صحيح في ${field}. المتوقع: ${error.params.type}`;
        case 'format':
          return `تنسيق ${field} غير صحيح. المتوقع: ${error.params.format}`;
        case 'pattern':
          return `قيمة ${field} لا تتطابق مع النمط المطلوب`;
        case 'enum':
          return `قيمة ${field} يجب أن تكون واحدة من: ${error.params.allowedValues.join(', ')}`;
        case 'maximum':
        case 'minimum':
          return `قيمة ${field} ${error.message}`;
        default:
          return `${field}: ${message}`;
      }
    });
  }

  /**
   * إضافة مخطط جديد للتحقق
   */
  public addSchema(name: string, schema: JSONSchema7): void {
    this.schemas.set(name, schema);
    this.validator.addSchema(schema, name);
  }

  /**
   * تهيئة المخططات الأساسية
   */
  private initializeSchemas(): void {
    // المخطط الأساسي للعنوان
    const addressSchema: JSONSchema7 = {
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
    const businessSchema: JSONSchema7 = {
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
    const invoiceLineSchema: JSONSchema7 = {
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
    const invoiceSchema: JSONSchema7 = {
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
  }
}