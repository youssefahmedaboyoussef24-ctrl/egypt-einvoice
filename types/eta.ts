export interface ETAInvoice {
  id: string;
  submissionId: string;
  issuerId: string;
  receiverId: string;
  issuer: {
    name: string;
    address: string;
  };
  receiver: {
    name: string;
    address: string;
  };
  documentNumber: string;
  documentType: ETADocumentType;
  dateTimeIssued: string;
  issueDate: string;
  dateTimeReceived: string;
  totalSales: number;
  totalDiscount: number;
  netAmount: number;
  totalAmount: number;
  status: ETAInvoiceStatus;
  createdAt: string;
  supplierName?: string;
  customerName?: string;
}

export enum ETAInvoiceStatus {
  Valid = 'Valid',
  Invalid = 'Invalid',
  Submitted = 'Submitted',
  Cancelled = 'Cancelled'
}

export enum ETADocumentType {
  Invoice = 'Invoice',
  CreditNote = 'CreditNote',
  DebitNote = 'DebitNote'
}

export interface ETAInvoicesResponse {
  documents: ETAInvoice[];
  metadata: {
    totalCount: number;
    pageSize: number;
    currentPage: number;
    totalPages: number;
  };
}

export interface ETAInvoiceFilterParams {
  startDate?: string;
  endDate?: string;
  status?: string;
  documentType?: string;
  issuerId?: string;
  receiverId?: string;
  documentNumber?: string;
  page?: number;
  pageSize?: number;
}

export enum ETAInvoiceStatus {
  SUBMITTED = "Submitted",
  VALID = "Valid",
  INVALID = "Invalid",
  REJECTED = "Rejected",
  CANCELLED = "Cancelled"
}

export enum ETADocumentType {
  INVOICE = "Invoice",
  CREDIT_NOTE = "Credit",
  DEBIT_NOTE = "Debit"
}