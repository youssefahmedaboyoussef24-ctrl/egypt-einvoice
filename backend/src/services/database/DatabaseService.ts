// ...existing code...
// DatabaseService.ts
import { PrismaClient, Prisma } from '@prisma/client';
// import logger from '../config/logger';

export class DatabaseService {
    private static instance: DatabaseService;
    private prisma: PrismaClient;

    private constructor() {
        this.prisma = new PrismaClient();
    }

    public static getInstance(): DatabaseService {
        if (!DatabaseService.instance) {
            DatabaseService.instance = new DatabaseService();
        }
        return DatabaseService.instance;
    }

    public async connect(): Promise<void> {
        try {
            await this.prisma.$connect();
            // logger.info('Successfully connected to database');
        } catch (error) {
            // logger.error('Failed to connect to database', { error });
            throw error;
        }
    }

    public async disconnect(): Promise<void> {
        try {
            await this.prisma.$disconnect();
            // logger.info('Successfully disconnected from database');
        } catch (error) {
            // logger.error('Failed to disconnect from database', { error });
            throw error;
        }
    }

    public getPrismaClient(): PrismaClient {
        return this.prisma;
    }

    async transaction<T>(fn: () => Promise<T>): Promise<T> {
        return await this.prisma.$transaction(fn);
    }

    async find<T extends keyof PrismaClient>(
        model: T,
        where: any
    ): Promise<any[]> {
        const client = this.prisma[model] as any;
        return await client.findMany({ where });
    }

    async findAll<T extends keyof PrismaClient>(
        model: T
    ): Promise<any[]> {
        const client = this.prisma[model] as any;
        return await client.findMany();
    }

    async findOne<T extends keyof PrismaClient>(
        model: T,
        where: any
    ): Promise<any | null> {
        const client = this.prisma[model] as any;
        return await client.findFirst({ where });
    }

    async create<T extends keyof PrismaClient>(
        model: T,
        data: any
    ): Promise<any> {
        const client = this.prisma[model] as any;
        return await client.create({ data });
    }

    async upsert<T extends keyof PrismaClient>(
        model: T,
        data: any
    ): Promise<any> {
        const { id, ...updateData } = data;
        const client = this.prisma[model] as any;
        return await client.upsert({
            where: { id: id || -1 },
            update: updateData,
            create: data,
        });
    }

    async update<T extends keyof PrismaClient>(
        model: T,
        where: any,
        data: any
    ): Promise<any> {
        const client = this.prisma[model] as any;
        return await client.update({ where, data });
    }

    async delete<T extends keyof PrismaClient>(
        model: T,
        where: any
    ): Promise<any> {
        const client = this.prisma[model] as any;
        return await client.delete({ where });
    }

    async exists<T extends keyof PrismaClient>(
        model: T,
        where: any
    ): Promise<boolean> {
        const client = this.prisma[model] as any;
        const count = await client.count({ where });
        return count > 0;
    }

    async insertInvoices(invoices: Prisma.InvoiceCreateManyInput[]): Promise<void> {
        await this.prisma.invoice.createMany({
            data: invoices,
        });
    }

    async insertCustomers(customers: Prisma.CustomerCreateManyInput[]): Promise<void> {
        await this.prisma.customer.createMany({
            data: customers,
        });
    }

    async getUnsynced(): Promise<Prisma.DocumentGetPayload<{}>[]> {
        return await this.prisma.document.findMany({
            where: {
                OR: [
                    { syncedAt: null },
                    {
                        AND: [
                            { syncedAt: { not: null } },
                            { updatedAt: { gt: "syncedAt" } }
                        ]
                    }
                ]
            }
        });
    }

    async exportAllData() {
        const data = await this.prisma.$transaction([
            this.prisma.user.findMany(),
            this.prisma.account.findMany(),
            this.prisma.product.findMany(),
            this.prisma.customer.findMany(),
            this.prisma.supplier.findMany(),
            this.prisma.transaction.findMany(),
            this.prisma.journal.findMany(),
            this.prisma.settings.findMany(),
            this.prisma.document.findMany()
        ]);

        return {
            users: data[0],
            accounts: data[1],
            products: data[2],
            customers: data[3],
            suppliers: data[4],
            transactions: data[5],
            journals: data[6],
            settings: data[7],
            documents: data[8]
        };
    }

    async getAllData() {
        return await this.exportAllData();
    }

    async insertManySkipDuplicates<T extends keyof PrismaClient>(model: T, data: any[]) {
        const client = this.prisma[model] as any;
        return await client.createMany({
            data,
            skipDuplicates: true
        });
    }

    async checkDuplicates<T extends keyof PrismaClient>(model: T, data: any[]) {
        const client = this.prisma[model] as any;
        const where = data.map((item: any) => ({
            OR: Object.entries(item)
                .filter(([key]) => !['id', 'createdAt', 'updatedAt'].includes(key))
                .map(([key, value]) => ({ [key]: value }))
        }));
        
        const existing = await client.findMany({
            where: { OR: where }
        });

        return existing;
    }

    async upsertMany<T extends keyof PrismaClient>(model: T, data: any[]) {
        const client = this.prisma[model] as any;
        const upserts = data.map((item: any) => {
            const { id, ...updateData } = item;
            return client.upsert({
                where: { id: id || -1 },
                update: updateData,
                create: item
            });
        });
        return await this.prisma.$transaction(upserts);
    }

    // ========== Invoice Methods ========== //
    async getInvoices(filters: any = {}): Promise<any[]> {
        return await this.prisma.invoice.findMany({
            where: filters,
            include: { documents: true, company: true }
        });
    }

    async createInvoice(data: any): Promise<any> {
        return await this.prisma.invoice.create({
            data,
            include: { documents: true, company: true }
        });
    }

    async getInvoiceById(id: number | string): Promise<any | null> {
        return await this.prisma.invoice.findUnique({
            where: { id: typeof id === 'string' ? parseInt(id) : id },
            include: { documents: true, company: true }
        });
    }

    async updateInvoice(id: number | string, updates: any): Promise<any> {
        return await this.prisma.invoice.update({
            where: { id: typeof id === 'string' ? parseInt(id) : id },
            data: updates,
            include: { documents: true, company: true }
        });
    }

    async cancelInvoice(id: number | string): Promise<any> {
        // Soft delete: set status to 'CANCELLED'
        return await this.prisma.invoice.update({
            where: { id: typeof id === 'string' ? parseInt(id) : id },
            data: { status: 'CANCELLED' }
        });
    }

    async getInvoiceStatus(id: number | string): Promise<string | null> {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: typeof id === 'string' ? parseInt(id) : id },
            select: { status: true }
        });
        return invoice?.status || null;
    }

    async resendInvoice(id: number | string): Promise<any> {
        // Dummy implementation: just return the invoice for now
        return await this.getInvoiceById(id);
    }
}

export default DatabaseService;