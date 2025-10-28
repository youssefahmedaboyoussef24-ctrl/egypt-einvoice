/**
 * ETA API Types
 * أنواع بيانات API منظومة الضرائب المصرية
 */

/**
 * Document Types
 * أنواع المستندات
 */
export type DocumentType = 'I' | 'C' | 'D';

/**
 * Document Status
 * حالة المستند
 */
export type DocumentStatus = 
  | 'DRAFT' 
  | 'PENDING' 
  | 'SUBMITTED' 
  | 'VALID' 
  | 'INVALID' 
  | 'REJECTED' 
  | 'CANCELLED';

/**
 * Business Type
 * نوع الكيان التجاري
 */
export type BusinessType = 'B' | 'P' | 'F';

/**
 * Currency Code (ISO 4217)
 * رمز العملة
 */
export type CurrencyCode = string; // e.g., 'EGP', 'USD', 'EUR'

/**
 * Tax Type
 * نوع الضريبة
 */
export type TaxType = 
  | 'T1'  // VAT - ضريبة القيمة المضافة
  | 'T2'  // Table Tax - ضريبة الجدول
  | 'T3'  // Entertainment Tax - ضريبة الترفيه
  | 'T4'; // Other - أخرى

/**
 * Address Information
 * معلومات العنوان
 */
export interface Address {
  branchID?: string;
  country: string;        // ISO 3166-1 alpha-2 country code
  governate: string;
  regionCity: string;
  street: string;
  buildingNumber?: string;
  postalCode?: string;
  floor?: string;
  room?: string;
  landmark?: string;
  additionalInformation?: string;
}

/**
 * Business/Company Information
 * معلومات الشركة أو الكيان التجاري
 */
export interface BusinessInfo {
  type: BusinessType;
  id: string;             // Tax registration number (9 digits)
  name: string;
  address: Address;
}

/**
 * Unit Value (Amount in different currencies)
 * قيمة الوحدة بالعملات المختلفة
 */
export interface UnitValue {
  currencySold: CurrencyCode;
  amountEGP: number;
  amountSold?: number;
  currencyExchangeRate?: number;
}

/**
 * Taxable Item (Tax details for an invoice line)
 * البند الخاضع للضريبة
 */
export interface TaxableItem {
  taxType: TaxType;
  amount: number;
  subType?: string;
  rate?: number;
}

/**
 * Discount Information
 * معلومات الخصم
 */
export interface Discount {
  rate?: number;
  amount: number;
}

/**
 * Invoice Line Item
 * سطر الفاتورة
 */
export interface InvoiceLine {
  description: string;
  itemType: 'GS1' | 'EGS';
  itemCode: string;
  unitType: string;
  quantity: number;
  internalCode?: string;
  salesTotal: number;
  total: number;
  valueDifference: number;
  totalTaxableFees?: number;
  netTotal: number;
  itemsDiscount?: number;
  unitValue: UnitValue;
  discount?: Discount;
  taxableItems: TaxableItem[];
}

/**
 * Payment Information
 * معلومات الدفع
 */
export interface PaymentInfo {
  bankName?: string;
  bankAddress?: string;
  bankAccountNo?: string;
  bankAccountIBAN?: string;
  swiftCode?: string;
  terms?: string;
}

/**
 * Delivery Information
 * معلومات التوصيل
 */
export interface DeliveryInfo {
  approach?: string;
  packaging?: string;
  dateValidity?: string;
  exportPort?: string;
  countryOfOrigin?: string;
  grossWeight?: number;
  netWeight?: number;
  terms?: string;
}

/**
 * Invoice/Document Signature
 * توقيع الفاتورة/المستند
 */
export interface DocumentSignature {
  signatureType: 'I' | 'C';
  value: string;
}

/**
 * Complete Invoice/Document Structure
 * هيكل الفاتورة/المستند الكامل
 */
export interface ETADocument {
  issuer: BusinessInfo;
  receiver: BusinessInfo;
  documentType: DocumentType;
  documentTypeVersion: string;
  dateTimeIssued: string;           // ISO 8601 format
  taxpayerActivityCode: string;     // 4 digits
  internalID: string;
  purchaseOrderReference?: string;
  purchaseOrderDescription?: string;
  salesOrderReference?: string;
  salesOrderDescription?: string;
  proformaInvoiceNumber?: string;
  payment?: PaymentInfo;
  delivery?: DeliveryInfo;
  invoiceLines: InvoiceLine[];
  totalDiscountAmount: number;
  totalSalesAmount: number;
  netAmount: number;
  taxTotals: TaxTotal[];
  totalAmount: number;
  extraDiscountAmount?: number;
  totalItemsDiscountAmount?: number;
  signatures?: DocumentSignature[];
}

/**
 * Tax Total Summary
 * ملخص إجمالي الضرائب
 */
export interface TaxTotal {
  taxType: TaxType;
  amount: number;
}

/**
 * Document Submission Request
 * طلب إرسال المستند
 */
export interface DocumentSubmissionRequest {
  documents: ETADocument[];
}

/**
 * Document Submission Response
 * استجابة إرسال المستند
 */
export interface DocumentSubmissionResponse {
  submissionId: string;
  acceptedDocuments: AcceptedDocument[];
  rejectedDocuments: RejectedDocument[];
}

/**
 * Accepted Document
 * مستند مقبول
 */
export interface AcceptedDocument {
  uuid: string;
  longId: string;
  internalId: string;
  hashKey: string;
}

/**
 * Rejected Document
 * مستند مرفوض
 */
export interface RejectedDocument {
  internalId: string;
  error: DocumentError;
}

/**
 * Document Error
 * خطأ المستند
 */
export interface DocumentError {
  code: string;
  message: string;
  propertyPath?: string;
  target?: any;
  innerError?: DocumentError[];
}

/**
 * Document Status Response
 * استجابة حالة المستند
 */
export interface DocumentStatusResponse {
  uuid: string;
  submissionId: string;
  longId: string;
  internalId: string;
  typeName: string;
  documentType: DocumentType;
  documentTypeVersion: string;
  status: DocumentStatus;
  cancelRequestDate?: string;
  rejectRequestDate?: string;
  declineCancelRequestDate?: string;
  receiptDate?: string;
  publicUrl?: string;
}

/**
 * Authentication Token Response
 * استجابة رمز المصادقة
 */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

/**
 * Invoice Filter Criteria
 * معايير فلترة الفواتير
 */
export interface InvoiceFilterCriteria {
  startDate?: string;          // ISO 8601 format
  endDate?: string;           // ISO 8601 format
  status?: DocumentStatus;
  documentType?: DocumentType;
  issuerId?: string;
  receiverId?: string;
  documentNumber?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Paginated Response
 * استجابة مقسمة إلى صفحات
 */
export interface PaginatedResponse<T> {
  data: T[];
  metadata: {
    totalCount: number;
    pageSize: number;
    currentPage: number;
    totalPages: number;
  };
}

/**
 * Company Information from ETA
 * معلومات الشركة من منظومة الضرائب
 */
export interface ETACompanyInfo {
  id: string;
  name: string;
  type: BusinessType;
  category?: string;
  address: Address;
  activities?: string[];
}

/**
 * ETA Error Response
 * استجابة الخطأ من منظومة الضرائب
 */
export interface ETAErrorResponse {
  error: string;
  error_description?: string;
  errors?: DocumentError[];
}

/**
 * Document Cancel Request
 * طلب إلغاء المستند
 */
export interface DocumentCancelRequest {
  status: 'cancelled';
  reason: string;
}

/**
 * Document Details Response
 * استجابة تفاصيل المستند
 */
export interface DocumentDetailsResponse extends ETADocument {
  uuid: string;
  submissionId: string;
  longId: string;
  status: DocumentStatus;
  publicUrl?: string;
}
