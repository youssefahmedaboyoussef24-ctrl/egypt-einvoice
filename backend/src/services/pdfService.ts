import PDFDocument from 'pdfkit';
import { BaseInvoice } from '../types/invoices';
import { formatCurrency } from '../utils/formatters';
import fs from 'fs';
import path from 'path';
import os from 'os';

export class PDFService {
    private static instance: PDFService | null = null;

    private constructor() {}

    public static getInstance(): PDFService {
        if (!PDFService.instance) {
            PDFService.instance = new PDFService();
        }
        return PDFService.instance;
    }

    public async generateInvoicePDF(invoice: BaseInvoice): Promise<string> {
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        
        // تعيين الخط العربي
        doc.registerFont('Cairo', path.join(__dirname, '../../assets/fonts/Cairo-Regular.ttf'));
        doc.font('Cairo');

        // إضافة معلومات الفاتورة
        doc.fontSize(25).text('فاتورة ضريبية', { align: 'right' });
        doc.moveDown();

        // معلومات الفاتورة الأساسية
        doc.fontSize(12);
        doc.text(`رقم الفاتورة: ${invoice.id}`, { align: 'right' });
        doc.text(`التاريخ: ${new Date(invoice.date).toLocaleDateString('ar-EG')}`, { align: 'right' });
        
        // Print payment info if available
        doc.text(`طريقة الدفع: ${invoice.payment.method}`, { align: 'right' });
        if (invoice.payment.terms) {
            doc.text(`شروط الدفع: ${invoice.payment.terms}`, { align: 'right' });
        }

        doc.moveDown();

        // جدول تفاصيل الفاتورة
        this.drawTable(doc, invoice.items);

        // المجموع
        doc.moveDown();
        doc.fontSize(14);
        doc.text(`الإجمالي: ${formatCurrency(invoice.totalAmount)}`, { align: 'right' });

        // حفظ الملف
        const outputPath = path.join(os.tmpdir(), `invoice-${invoice.id}.pdf`);
        doc.pipe(fs.createWriteStream(outputPath));
        doc.end();

        return new Promise((resolve) => {
            doc.on('end', () => {
                resolve(outputPath);
            });
        });
    }

    private drawTable(doc: PDFKit.PDFDocument, items: any[]) {
        const startX = 50;
        let startY = doc.y;
        const rowHeight = 30;
        const colWidth = (doc.page.width - 100) / 5;

        // رسم رؤوس الأعمدة
        doc.fontSize(10);
        ['الوصف', 'الكمية', 'السعر', 'الضريبة', 'الإجمالي'].forEach((header, i) => {
            doc.text(header, startX + (i * colWidth), startY, {
                width: colWidth,
                align: 'right'
            });
        });

        startY += rowHeight;

        // رسم البيانات
        items.forEach((item) => {
            doc.text(item.description, startX, startY, { width: colWidth, align: 'right' });
            doc.text(item.quantity.toString(), startX + colWidth, startY, { width: colWidth, align: 'right' });
            doc.text(formatCurrency(item.unitPrice), startX + (2 * colWidth), startY, { width: colWidth, align: 'right' });
            doc.text(`${(item.taxRate * 100).toFixed(0)}%`, startX + (3 * colWidth), startY, { width: colWidth, align: 'right' });
            doc.text(formatCurrency(item.quantity * item.unitPrice * (1 + item.taxRate)), startX + (4 * colWidth), startY, { width: colWidth, align: 'right' });
            startY += rowHeight;
        });
    }
}

export default PDFService;