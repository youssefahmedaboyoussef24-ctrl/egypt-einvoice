import { read, utils } from 'xlsx';
import { BaseInvoice, ETAInvoice, ETAInvoiceLine } from '../types/invoices';
import { DocumentType, InvoiceStatus, ReceiverType } from '../types/enums';
import { validateTaxpayerId } from '../utils/validators';
import { DatabaseService } from './databaseService';
import { DatabaseManager } from '../db/DatabaseManager';

export class BulkImportService {
    private static instance: BulkImportService | null = null;
    private dbService: DatabaseService;

    private constructor() {
        this.dbService = DatabaseService.getInstance();
    }

    public static getInstance(): BulkImportService {
        if (!BulkImportService.instance) {
            BulkImportService.instance = new BulkImportService();
        }
        return BulkImportService.instance;
    }

    public async parseExcelFile(filePath: string): Promise<BaseInvoice[]> {
        try {
            const workbook = read(filePath);
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const data: any[] = utils.sheet_to_json(sheet);

            return data.map(row => ({
                id: row['رقم الفاتورة'],
                totalAmount: parseFloat(row['المبلغ الإجمالي']),
                totalTax: parseFloat(row['إجمالي الضريبة']),
                date: row['تاريخ الإصدار'],
                dueDate: row['تاريخ الاستحقاق'],
                status: row['الحالة'],
                items: this.parseLineItems(row),
                payment: {
                    method: row['طريقة الدفع'],
                    terms: row['شروط الدفع']
                }
            }));
        } catch (error) {
            console.error('خطأ في معالجة ملف الإكسل:', error);
            throw error;
        }
    }

    private parseLineItems(row: any): any[] {
        const itemsStr = row['بنود الفاتورة'];
        if (!itemsStr) return [];

        try {
            const items = JSON.parse(itemsStr);
            return items.map((item: any) => ({
                description: item.description,
                quantity: parseFloat(item.quantity),
                unitPrice: parseFloat(item.unitPrice),
                total: parseFloat(item.total),
                taxRate: parseFloat(item.taxRate),
                taxAmount: parseFloat(item.taxAmount)
            }));
        } catch (error) {
            console.error('خطأ في تحليل بنود الفاتورة:', error);
            return [];
        }
    }

    public async validateInvoices(invoices: Partial<BaseInvoice>[]): Promise<{
        valid: BaseInvoice[];
        errors: { index: number; message: string }[];
    }> {
        const validInvoices: BaseInvoice[] = [];
        const errors: { index: number; message: string }[] = [];

        invoices.forEach((invoice, index) => {
            if (this.validateInvoice(invoice)) {
                validInvoices.push(invoice as BaseInvoice);
            } else {
                errors.push({
                    index,
                    message: 'بيانات الفاتورة غير صالحة'
                });
            }
        });

        return { valid: validInvoices, errors };
    }

    private validateInvoice(invoice: Partial<BaseInvoice>): boolean {
        if (!invoice.id || !invoice.totalAmount || !invoice.totalTax || !invoice.date || !invoice.status) {
            return false;
        }

        if (!invoice.items || invoice.items.length === 0) {
            return false;
        }

        if (!invoice.payment || !invoice.payment.method) {
            return false;
        }

        return true;
    }

    public async processInvoiceData(headersData: any[], itemsData: any[]): Promise<ETAInvoice[]> {
        try {
            const invoiceMap = new Map<string, ETAInvoice>();

            for (const row of headersData) {
                if (!this.validateInvoiceData(row)) {
                    throw new Error(`بيانات الفاتورة غير صحيحة: ${row['الرقم الداخلي للفاتورة']}`);
                }

                const invoice: ETAInvoice = {
                    internalID: row['الرقم الداخلي للفاتورة'],
                    issuer: await this.getIssuerData(),
                    receiver: {
                        type: row['نوع المتلقي'],
                        id: row['الرقم الضريبي للمتلقي'],
                        name: row['اسم المتلقي'],
                        address: {
                            governate: row['عنوان المتلقي - المحافظة'],
                            regionCity: row['عنوان المتلقي - المدينة'],
                            street: row['عنوان المتلقي - الشارع'],
                            buildingNumber: row['عنوان المتلقي - رقم المبنى']
                        }
                    },
                    documentType: row['نوع المستند'],
                    documentTypeVersion: '1.0',
                    dateTimeIssued: this.formatDateTime(row['تاريخ إصدار الفاتورة']),
                    taxpayerActivityCode: row['كود النشاط الضريبي'],
                    purchaseOrderReference: row['رقم أمر الشراء'],
                    invoiceLines: [],
                    totalSalesAmount: 0,
                    netAmount: 0,
                    totalAmount: 0,
                    signatures: [],
                    taxTotals: []
                };

                invoiceMap.set(invoice.internalID, invoice);
            }

            for (const row of itemsData) {
                const invoice = invoiceMap.get(row['الرقم الداخلي للفاتورة']);
                if (!invoice) continue;

                const line = this.createInvoiceLine(row);
                invoice.invoiceLines.push(line);
            }

            for (const invoice of invoiceMap.values()) {
                this.calculateTotals(invoice);
            }

            return Array.from(invoiceMap.values());
        } catch (error) {
            console.error('Error processing invoice data:', error);
            throw error;
        }
    }

    private formatDateTime(dateStr: string): string {
        try {
            const date = new Date(dateStr);
            return date.toISOString();
        } catch {
            throw new Error('تنسيق التاريخ غير صحيح');
        }
    }

    private async getIssuerData(): Promise<any> {
        const prisma = DatabaseManager.getInstance().getPrismaClient();
        const settings = await prisma.settings.findFirst();
        if (!settings?.companyInfo) {
            throw new Error('لم يتم العثور على بيانات الشركة');
        }
        return JSON.parse(settings.companyInfo);
    }

    private validateInvoiceData(row: any): boolean {
        const required = [
            'الرقم الداخلي للفاتورة',
            'تاريخ إصدار الفاتورة',
            'نوع المستند',
            'كود النشاط الضريبي',
            'الرقم الضريبي للمتلقي',
            'اسم المتلقي',
            'نوع المتلقي',
            'عنوان المتلقي - المحافظة',
            'عنوان المتلقي - المدينة',
            'عنوان المتلقي - الشارع',
            'عنوان المتلقي - رقم المبنى'
        ];

        if (!required.every(field => row[field])) {
            return false;
        }

        if (!validateTaxpayerId(row['الرقم الضريبي للمتلقي'])) {
            return false;
        }

        if (!Object.values(DocumentType).includes(row['نوع المستند'] as DocumentType)) {
            return false;
        }

        if (!Object.values(ReceiverType).includes(row['نوع المتلقي'] as ReceiverType)) {
            return false;
        }

        return true;
    }

    private createInvoiceLine(row: any): ETAInvoiceLine {
        const unitPrice = Number(row['سعر الوحدة']);
        const quantity = Number(row['الكمية']);
        const salesTotal = unitPrice * quantity;
        const discountRate = row['نسبة الخصم'] ? Number(row['نسبة الخصم']) : 0;
        const discountAmount = row['قيمة الخصم'] ? Number(row['قيمة الخصم']) : (salesTotal * discountRate / 100);
        const netTotal = salesTotal - discountAmount;
        const taxRate = Number(row['نسبة الضريبة']);
        const taxAmount = netTotal * (taxRate / 100);

        return {
            description: row['وصف الصنف'],
            itemType: 'GS1',
            itemCode: row['كود الصنف'],
            unitType: row['نوع الوحدة'],
            quantity,
            unitValue: {
                currencySold: 'EGP',
                amountEGP: unitPrice
            },
            salesTotal,
            total: netTotal + taxAmount,
            valueDifference: 0,
            totalTaxableFees: 0,
            netTotal,
            discount: discountRate > 0 ? {
                rate: discountRate,
                amount: discountAmount
            } : undefined,
            taxableItems: [{
                taxType: row['نوع الضريبة'],
                amount: taxAmount,
                subType: row['نوع الضريبة'] === 'T1' ? 'V009' : 'T2',
                rate: taxRate
            }],
            internalCode: row['كود الصنف']
        };
    }

    private calculateTotals(invoice: ETAInvoice): void {
        let totalSalesAmount = 0;
        let totalDiscountAmount = 0;
        let netAmount = 0;
        const taxTotals = new Map<string, number>();

        for (const line of invoice.invoiceLines) {
            totalSalesAmount += line.salesTotal;
            totalDiscountAmount += line.discount?.amount || 0;
            netAmount += line.netTotal;

            for (const tax of line.taxableItems) {
                const current = taxTotals.get(tax.taxType) || 0;
                taxTotals.set(tax.taxType, current + tax.amount);
            }
        }

        invoice.totalSalesAmount = totalSalesAmount;
        invoice.totalDiscountAmount = totalDiscountAmount;
        invoice.netAmount = netAmount;
        invoice.totalAmount = netAmount + Array.from(taxTotals.values()).reduce((sum, val) => sum + val, 0);
        invoice.taxTotals = Array.from(taxTotals.entries()).map(([taxType, amount]) => ({
            taxType,
            amount
        }));
    }
}

export default BulkImportService;