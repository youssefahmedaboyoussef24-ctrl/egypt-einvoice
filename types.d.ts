declare global {
    interface Window {
        api: {
            invokeMain: (channel: string, data: any) => Promise<any>;
        };
    }
}
export declare enum Language {
    EN = "en",
    AR = "ar"
}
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
export declare enum InvoiceStatus {
    DRAFT = "draft",
    SENT = "sent",
    VALID = "valid",
    INVALID = "invalid",
    CANCELED = "canceled"
}
export interface InvoiceLineItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
}
export interface Invoice {
    id: string;
    customerName: string;
    issueDate: string;
    dueDate: string;
    totalAmount: number;
    status: InvoiceStatus;
    lineItems: InvoiceLineItem[];
    notes: string;
}
export interface PurchaseInvoice {
    id: string;
    supplierName: string;
    issueDate: string;
    totalAmount: number;
    status: InvoiceStatus;
}
export declare enum DocumentType {
    PDF = "pdf",
    XML = "xml",
    JPG = "jpg"
}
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
    description: string;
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
