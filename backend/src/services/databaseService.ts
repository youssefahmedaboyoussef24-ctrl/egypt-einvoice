import { PrismaClient } from '@prisma/client';
import { BaseInvoice } from '../../../types';

export class DatabaseService {
  private prisma: PrismaClient;
  private static instance: DatabaseService;

  private constructor() {
    this.prisma = new PrismaClient();
  }

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async insertInvoice(invoice: BaseInvoice, companyId: number) {
    return this.prisma.invoice.create({
      data: {
        internalId: invoice.id,
        totalAmount: invoice.totalAmount,
        totalTax: invoice.totalTax,
        issueDate: new Date(invoice.date),
        dueDate: invoice.dueDate ? new Date(invoice.dueDate) : null,
        status: invoice.status,
        paymentMethod: invoice.payment.method,
        paymentTerms: invoice.payment.terms,
        companyId,
        lineItems: {
          create: invoice.items.map(item => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.total,
            taxRate: item.taxRate,
            taxAmount: item.taxAmount
          }))
        }
      }
    });
  }

  async disconnect() {
    await this.prisma.$disconnect();
  }
}

export default DatabaseService;