import { PrismaClient } from '@prisma/client';
import { Invoice } from '../types';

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

  async insertInvoice(invoice: Invoice) {
    return this.prisma.invoice.create({
      data: {
        ...invoice,
        issuer: { create: invoice.issuer },
        receiver: { create: invoice.receiver },
        items: { create: invoice.items }
      }
    });
  }

  async disconnect() {
    await this.prisma.$disconnect();
  }
}

export default DatabaseService;