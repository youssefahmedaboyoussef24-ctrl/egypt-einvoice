
// Define a local Settings type or import from generated Prisma types if available
interface Settings {
  id: number;
  apiVersion: string;
  clientId: string;
  clientSecret?: string;
  token?: string | null;
  tokenExpiry?: Date | null;
  lastSync?: Date | null;
  syncedAt?: Date | null;
}

export interface EtaInvoice {
  issuerId: string;
  receiverId: string;
  documentId: string;
  submissionId: string;
  status: string;
  submissionDate: string;
}

export interface ETAResponse {
  status: string;
  validationResults: Array<{
    error: string;
    propertyPath: string;
    value: string;
  }>;
    documents?: Array<{
    id: string;
    status: string;
    submissionId?: string;
    issuerId?: string;
    receiverId?: string;
    content?: any;
    dateTimeIssued?: string;
    dateTimeReceived?: string;
  }>;
  totalCount?: number;
  submissionId?: string;
}

export interface ETAInvoiceRequest {
  issuerId: string;
  receiverId: string;
  documentId: string;
}



export interface ETAAuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface ETACompanyInfo {
  name: string;
  taxId: string;
  address: string;
}