import { Role, InvoiceStatus } from './enums';

export * from './enums';
export * from './eta';

export interface ETASettings {
  id: number;
  apiVersion: string;
  token: string;
  tokenExpiry: Date;
  clientId?: string;
  clientSecret?: string;
}

export interface ETAResponse {
  status: string;
  validationResults: Array<{
    error: string;
    propertyPath: string;
    value: string;
  }>;
}

export interface ETAInvoiceRequest {
  issuerId: string;
  receiverId: string;
  documentId: string;
  // Other properties
}

export interface UserInterface {
  id: number;
  email: string;
  username: string;
  password: string;
  role: Role;
  isActive: boolean;
  companyId?: number;
}

export interface CompanyInterface {
  id: number;
  name: string;
  taxNumber: string;
  address: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  isTrialMode: boolean;
  trialInvoices: number;
}

export interface InvoiceInterface {
  id: number;
  invoiceNumber: string;
  issueDate: Date;
  totalAmount: number;
  vatAmount: number;
  status: InvoiceStatus;
  etaId?: string;
  etaStatus?: string;
  companyId: number;
}

export interface DocumentInterface {
  id: number;
  filename: string;
  path: string;
  type: string;
  size: number;
  companyId: number;
  invoiceId?: number | null;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
  syncedAt?: Date | null;
  items?: string | null;
  totalAmount?: number | null;
  [key: string]: any;
}

export interface SettingsInterface {
  id: number;
  companyId: number;
  language: string;
  theme: string;
  currency: string;
  clientId?: string;
  clientSecret?: string;
  apiVersion?: string;
  token?: string;
  tokenExpiry?: Date;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface JWTPayload {
  userId: number;
  email: string;
  role: Role;
  companyId?: number;
}