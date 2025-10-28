export enum InvoiceStatus {
    DRAFT = 'draft',
    SENT = 'sent',
    VALID = 'valid',
    INVALID = 'invalid',
    CANCELED = 'canceled'
}

export interface BaseInvoice {
    id: string;
    totalAmount: number;
    totalTax: number;
    date: string;
    dueDate?: string;
    status: InvoiceStatus;
    items: any[];
    payment: {
        method: string;
        terms?: string;
    };
}

export interface ETAAddress {
    governate: string;
    regionCity: string;
    street: string;
    buildingNumber: string;
}

export interface ETAParty {
    type: string;
    id: string;
    name: string;
    address: ETAAddress;
}

export interface ETADiscount {
    rate: number;
    amount: number;
}

export interface ETATaxableItem {
    taxType: string;
    amount: number;
    subType: string;
    rate: number;
}

export interface ETAInvoiceLine {
    description: string;
    itemType: string;
    itemCode: string;
    unitType: string;
    quantity: number;
    unitValue: {
        currencySold: string;
        amountEGP: number;
    };
    salesTotal: number;
    total: number;
    valueDifference: number;
    totalTaxableFees: number;
    netTotal: number;
    discount?: ETADiscount;
    taxableItems: ETATaxableItem[];
    internalCode: string;
}

export interface ETATaxTotal {
    taxType: string;
    amount: number;
}

export interface ETAInvoice {
    internalID: string;
    issuer: any; // TODO: Define proper type
    receiver: ETAParty;
    documentType: string;
    documentTypeVersion: string;
    dateTimeIssued: string;
    taxpayerActivityCode: string;
    purchaseOrderReference?: string;
    invoiceLines: ETAInvoiceLine[];
    totalSalesAmount: number;
    totalDiscountAmount?: number;
    netAmount: number;
    totalAmount: number;
    signatures: any[]; // TODO: Define proper type
    taxTotals: ETATaxTotal[];
}