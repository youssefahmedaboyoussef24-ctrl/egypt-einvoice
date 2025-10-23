export interface EtaInvoice {
  issuerId: string;
  receiverId: string;
  documentId: string;
  submissionId: string;
  status: string;
  submissionDate: string;
}

export interface EtaInvoiceResponse {
  acceptedDocuments: EtaInvoice[];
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
}

export interface ETASettings {
  id: number;
  apiVersion: string;
  token: string;
  tokenExpiry: Date;
  clientId?: string;
  clientSecret?: string;
}