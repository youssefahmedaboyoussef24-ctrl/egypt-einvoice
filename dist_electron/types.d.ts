export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark';
export interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
}
export interface Company {
    id: string;
    name: string;
    logoUrl: string;
    lastLogin: string;
}
export interface User {
    username: string;
}
export type Translations = {
    [key: string]: {
        [key: string]: string;
    };
};
export interface LocalizationContextType {
    language: Language;
    setLanguage: (language: Language) => void;
    t: (key: string) => string;
}
export type Page = 'launcher' | 'login' | 'userSetup' | 'dashboard';
export type DashboardModule = 'dashboard' | 'sales' | 'invoices' | 'products' | 'purchases' | 'accounts' | 'reports' | 'archive' | 'settings';
import type { InvoiceStatus } from './src/constants/invoiceConstants';
export type { InvoiceStatus };
export interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    taxId?: string;
}
export interface Product {
    id: string;
    name: string;
    code: string;
    price: number;
    description?: string;
    taxRate: number;
}
export interface Settings {
    companyName: string;
    language: Language;
    theme: Theme;
    currency: string;
}
export interface License {
    key: string;
    companyName: string;
    taxId: string;
    expiryDate: string;
    maxInvoices: number;
    features: LicenseFeatures;
    status: 'trial' | 'full';
    invoiceCount: number;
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
export interface InvoiceLine {
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
    taxRate: number;
    taxAmount: number;
}
export interface BaseInvoice {
    id: string;
    totalAmount: number;
    totalTax: number;
    date: string;
    dueDate?: string;
    status: InvoiceStatus;
    items: InvoiceLine[];
    payment: {
        method: string;
        terms?: string;
    };
}
export interface Invoice extends BaseInvoice {
    issuer: {
        name: string;
        address: string;
        taxId: string;
    };
    receiver: {
        name: string;
        address: string;
        taxId?: string;
    };
}
export interface PurchaseInvoice extends BaseInvoice {
    supplier: {
        name: string;
        address: string;
        taxId: string;
    };
    company: {
        name: string;
        address: string;
        taxId?: string;
    };
}
export interface InvoiceLineItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
}
export interface ExtendedInvoiceLineItem extends InvoiceLineItem {
    totalTax: number;
    subTotal: number;
    notes?: string;
}
import { DocumentType } from './src/constants/documentConstants';
export { DocumentType };
export interface ArchivedDocument {
    id: string;
    name: string;
    type: DocumentType;
    linkedInvoice: string;
    archivedDate: string;
    size: string;
}
export interface AppUser {
    id: string;
    name: string;
    email: string;
    role: 'Admin' | 'Standard' | 'Read-only';
    lastActive: string;
}
export interface ETASettings {
    clientId: string;
    clientSecret: string;
    token: string | null;
    tokenExpiry: string | null;
    apiVersion: 'v0.9' | 'v1.0';
}
export interface SettingsContextType {
    settings: ETASettings;
    isAuthenticated: boolean;
    updateSettings: (newSettings: Partial<ETASettings>) => void;
    handleAuthenticate: () => Promise<boolean>;
}
export type LicenseStatus = 'trial' | 'full';
export interface License {
    status: LicenseStatus;
    invoiceCount: number;
}
export interface LicenseContextType {
    license: License;
    activateLicense: (key: string) => boolean;
    incrementInvoiceCount: () => void;
    canSendInvoice: boolean;
}
export interface Account {
    id: string;
    name: string;
    type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
    balance: number;
}
export interface JournalEntry {
    id: string;
    date: string;
    description: string;
    debit: number;
    credit: number;
    account: string;
}
export interface Product {
    id: string;
    code: string;
    name: string;
    description?: string;
    price: number;
    taxRate: number;
}
export interface FinancialReportItem {
    name: string;
    value: number;
    isSubtotal?: boolean;
}
export interface FinancialReportSection {
    title: string;
    items: FinancialReportItem[];
    total: FinancialReportItem;
}
export interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
}
