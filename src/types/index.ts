// Auth Types
export interface User {
    id: number;
    email: string;
    name: string;
    role: string;
    companyId?: number;
    lastLogin?: Date;
}

export interface Company {
    id: number;
    name: string;
    taxId: string;
    address: string;
    phoneNumber: string;
    email: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Document Types
export interface Document {
    id: number;
    uuid: string;
    type: string;
    status: string;
    filename: string;
    path: string;
    size: number;
    companyId: number;
    invoiceId?: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface DocumentResponse {
    id: number;
    documentUUID: string;
    response: string;
    status: string;
    createdAt: Date;
}

// Settings Types
export interface Settings {
    id: number;
    companyId: number;
    language: string;
    theme: string;
    currency: string;
    clientId: string;
    clientSecret: string;
    apiVersion: string;
    token: string;
    tokenExpiry: Date;
    lastSync: Date;
}

// Activity Types
export interface ActivityData {
    id: number;
    type: ActivityType;
    userId: number;
    companyId: number;
    details: string;
    timestamp: Date;
}

export enum ActivityType {
    LOGIN = 'LOGIN',
    LOGOUT = 'LOGOUT',
    CREATE_INVOICE = 'CREATE_INVOICE',
    UPDATE_INVOICE = 'UPDATE_INVOICE',
    DELETE_INVOICE = 'DELETE_INVOICE',
    UPLOAD_DOCUMENT = 'UPLOAD_DOCUMENT',
    SYSTEM_UPDATE = 'SYSTEM_UPDATE'
}

export interface ActivityFilter {
    type?: ActivityType;
    startDate?: Date;
    endDate?: Date;
    userId?: number;
}

export interface ActivityStats {
    totalActivities: number;
    activityByType: Record<ActivityType, number>;
    activityTrend: Array<{
        date: string;
        count: number;
    }>;
}

// Permission Types
export interface Permission {
    id: number;
    name: string;
    description: string;
    module: string;
}

export interface Role {
    id: number;
    name: string;
    description: string;
    permissions: Permission[];
}

export interface UserGroup {
    id: number;
    name: string;
    description: string;
    roles: Role[];
}

// Invoice Types
export interface Invoice {
    id: number;
    internalID: string;
    submissionId?: string;
    status: string;
    totalAmount: number;
    totalSales: number;
    totalDiscount: number;
    items: InvoiceItem[];
    createdAt: Date;
    updatedAt: Date;
}

export interface InvoiceItem {
    id: number;
    productId: string;
    description: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    discountAmount: number;
    invoiceId: number;
}

// Integration Types
export interface ERPConfig {
    type: string;
    url: string;
    username: string;
    password: string;
    companyId: number;
}

// Context Types
export interface DatabaseContextType {
    isConnected: boolean;
    connect: () => Promise<void>;
    disconnect: () => Promise<void>;
}

export interface AppStateContextType {
    user: User | null;
    company: Company | null;
    setUser: (user: User | null) => void;
    setCompany: (company: Company | null) => void;
}

export type DashboardModule = 
    | 'dashboard'
    | 'invoices'
    | 'products'
    | 'purchases'
    | 'accounts'
    | 'reports'
    | 'archive'
    | 'settings';