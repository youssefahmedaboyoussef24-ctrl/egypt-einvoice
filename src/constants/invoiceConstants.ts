export type InvoiceStatus = 'draft' | 'sent' | 'valid' | 'invalid' | 'canceled';

export const InvoiceStatusEnum = {
  DRAFT: 'draft',
  SENT: 'sent',
  VALID: 'valid',
  INVALID: 'invalid',
  CANCELED: 'canceled'
} as const;

export { InvoiceStatusEnum as default };