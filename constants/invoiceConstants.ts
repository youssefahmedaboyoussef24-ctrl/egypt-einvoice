import type { InvoiceStatus } from '../types';

export const InvoiceStatusEnum = {
  DRAFT: 'draft' as InvoiceStatus,
  SENT: 'sent' as InvoiceStatus,
  VALID: 'valid' as InvoiceStatus,
  INVALID: 'invalid' as InvoiceStatus,
  CANCELED: 'canceled' as InvoiceStatus
} as const;