export interface License {
    key: string;
    companyName: string;
    taxId: string;
    expiryDate: string;
    maxInvoices: number;
    features: LicenseFeatures;
}

export interface LicenseFeatures {
    unlimitedInvoices: boolean;
    multipleUsers: boolean;
    dataExport: boolean;
    customReports: boolean;
    apiAccess: boolean;
}

export interface LicenseValidationResult {
    isValid: boolean;
    message: string;
    offline?: boolean;
    details?: {
        daysRemaining?: number;
        invoicesRemaining?: number;
    };
}