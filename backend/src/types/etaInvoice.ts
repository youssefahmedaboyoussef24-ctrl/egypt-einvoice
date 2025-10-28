export interface ETAIssuer {
    address: {
        branchID: string;
        country: string;
        governate: string;
        regionCity: string;
        street: string;
        buildingNumber: string;
        postalCode?: string;
        floor?: string;
        room?: string;
        landmark?: string;
        additionalInformation?: string;
    };
    type: string;
    id: string;
    name: string;
}

export interface ETAReceiver {
    address: {
        country: string;
        governate: string;
        regionCity: string;
        street: string;
        buildingNumber: string;
        postalCode?: string;
        floor?: string;
        room?: string;
        landmark?: string;
        additionalInformation?: string;
    };
    type: string;
    id: string;
    name: string;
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
        amountSold?: number;
        currencyExchangeRate?: number;
    };
    salesTotal: number;
    total: number;
    valueDifference?: number;
    totalTaxableFees?: number;
    netTotal: number;
    itemsDiscount?: number;
    discount?: {
        rate: number;
        amount: number;
    };
    taxableItems: Array<{
        taxType: string;
        amount: number;
        subType: string;
        rate: number;
    }>;
    internalCode?: string;
}

export interface ETAInvoice {
    issuer: ETAIssuer;
    receiver: ETAReceiver;
    documentType: string;
    documentTypeVersion: string;
    dateTimeIssued: string;
    taxpayerActivityCode: string;
    internalID: string;
    purchaseOrderReference?: string;
    purchaseOrderDescription?: string;
    salesOrderReference?: string;
    salesOrderDescription?: string;
    proformaInvoiceNumber?: string;
    payment: {
        bankName?: string;
        bankAddress?: string;
        bankAccountNo?: string;
        bankAccountIBAN?: string;
        swiftCode?: string;
        terms?: string;
    };
    delivery?: {
        approach?: string;
        packaging?: string;
        dateValidity?: string;
        exportPort?: string;
        countryOfOrigin?: string;
        grossWeight?: number;
        netWeight?: number;
        terms?: string;
    };
    invoiceLines: ETAInvoiceLine[];
    totalDiscountAmount?: number;
    totalSalesAmount: number;
    netAmount: number;
    totalAmount: number;
    extraDiscountAmount?: number;
    totalItemsDiscountAmount?: number;
    signatures: Array<{
        signatureType: string;
        value: string;
    }>;
    taxTotals: Array<{
        taxType: string;
        amount: number;
    }>;
}