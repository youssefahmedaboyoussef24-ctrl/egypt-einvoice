export enum Role {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED'
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  INVALID = 'INVALID',
  CANCELLED = 'CANCELLED'
}

// Type guards
export const isRole = (value: string): value is Role => {
  return Object.values(Role).includes(value as Role);
};

export const isInvoiceStatus = (value: string): value is InvoiceStatus => {
  return Object.values(InvoiceStatus).includes(value as InvoiceStatus);
};

export const isDocumentStatus = (value: string): value is DocumentStatus => {
  return Object.values(DocumentStatus).includes(value as DocumentStatus);
};