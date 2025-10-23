// types/invoice.ts
export interface Invoice {
    id: number;
    invoiceNumber: string;
    issueDate: Date;
    totalAmount: number;
    vatAmount: number;
    status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
    companyId: number;
    documents?: any[];
    createdAt: Date;
    updatedAt: Date;
}

export interface InvoiceBatch {
    id: number;
    batchNumber: string;
    submissionUUID: string;
    totalInvoices: number;
    processedInvoices: number;
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';
    dateCreated: Date;
    dateUpdated: Date;
    error?: string;
}