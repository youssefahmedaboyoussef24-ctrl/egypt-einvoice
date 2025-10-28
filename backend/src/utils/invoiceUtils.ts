import { z } from 'zod';

// Invoice item schema
export const invoiceItemSchema = z.object({
  description: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number().positive(),
  discount: z.number().min(0).default(0),
  taxRate: z.number().min(0).max(100).default(14), // Default Egyptian VAT rate
  total: z.number().positive()
});

// Invoice schema
export const createInvoiceSchema = z.object({
  customerName: z.string(),
  customerTaxNumber: z.string(),
  customerAddress: z.string(),
  issueDate: z.string().transform(str => new Date(str)),
  dueDate: z.string().transform(str => new Date(str)),
  items: z.array(invoiceItemSchema),
  notes: z.string().optional()
});

// Calculate invoice totals
export const calculateTotals = (items: z.infer<typeof invoiceItemSchema>[]) => {
  return items.reduce((acc, item) => {
    const itemTotal = item.quantity * item.unitPrice * (1 - item.discount / 100);
    const itemVAT = itemTotal * (item.taxRate / 100);
    const itemTax = itemVAT;
    
    return {
      subTotal: acc.subTotal + itemTotal,
      totalVAT: acc.totalVAT + itemVAT,
      totalTax: acc.totalTax + itemTax,
      total: acc.total + itemTotal + itemVAT
    };
  }, { subTotal: 0, totalVAT: 0, totalTax: 0, total: 0 });
};

// Generate invoice number
export const generateInvoiceNumber = (companyId: number, date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `INV-${companyId}-${year}${month}-${random}`;
};

// Generate ETA compatible JSON
export const generateETAJson = (invoice: any, company: any) => {
  return {
    issuer: {
      address: company.address,
      type: "B",
      id: company.taxNumber,
      name: company.name
    },
    receiver: {
      address: invoice.customerAddress,
      type: "B",
      id: invoice.customerTaxNumber,
      name: invoice.customerName
    },
    documentType: "I",
    documentTypeVersion: "1.0",
    dateTimeIssued: invoice.issueDate.toISOString(),
    taxpayerActivityCode: "1234", // Should be configured per company
  internalId: invoice.invoiceNumber,
    invoiceLines: invoice.items.map((item: any, index: number) => ({
      description: item.description,
      itemType: "GS1",
      itemCode: `${index + 1}`,
      unitType: "EA",
      quantity: item.quantity,
      unitValue: {
        amountEGP: item.unitPrice,
        currencySold: "EGP",
        currencyExchangeRate: 1
      },
      salesTotal: item.quantity * item.unitPrice,
      discount: {
        rate: item.discount,
        amount: (item.quantity * item.unitPrice * item.discount) / 100
      },
      taxableItems: [{
        taxType: "T1",
        amount: (item.quantity * item.unitPrice * item.taxRate) / 100,
        subType: "V009",
        rate: item.taxRate
      }],
      total: item.total
    })),
    totalSalesAmount: invoice.subTotal,
    totalDiscountAmount: invoice.items.reduce((acc: number, item: any) => 
      acc + (item.quantity * item.unitPrice * item.discount) / 100, 0),
    netAmount: invoice.subTotal,
    taxTotals: [{
      taxType: "T1",
      amount: invoice.totalVAT
    }],
    totalAmount: invoice.total
  };
};