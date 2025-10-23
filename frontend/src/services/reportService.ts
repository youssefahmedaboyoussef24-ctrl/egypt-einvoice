import { format } from 'date-fns';
import { prisma } from '../database';
import { Invoice, InvoiceStatus } from '@prisma/client';
import * as ExcelJS from 'exceljs';
import * as PDFDocument from 'pdfkit';
import { formatCurrency } from '../utils/formatters';

export interface ReportFilters {
  startDate: Date;
  endDate: Date;
  period: 'daily' | 'weekly' | 'monthly';
  documentTypes?: string[];
  statuses?: InvoiceStatus[];
}

export interface ReportData {
  date: string;
  totalSales: number;
  totalTax: number;
  invoiceCount: number;
  averageValue: number;
}

export interface PeriodComparison {
  currentPeriod: ReportData[];
  previousPeriod: ReportData[];
  percentageChange: {
    totalSales: number;
    invoiceCount: number;
    averageValue: number;
  };
}

export class ReportService {
  /**
   * استرجاع تقرير المبيعات مع المقارنة
   */
  static async getSalesReport(filters: ReportFilters): Promise<PeriodComparison> {
    const { startDate, endDate, period, documentTypes, statuses } = filters;

    // حساب الفترة السابقة
    const periodLength = endDate.getTime() - startDate.getTime();
    const previousStartDate = new Date(startDate.getTime() - periodLength);
    const previousEndDate = new Date(endDate.getTime() - periodLength);

    // جلب بيانات الفترتين
    const [currentData, previousData] = await Promise.all([
      this.getPeriodData(startDate, endDate, period, documentTypes, statuses),
      this.getPeriodData(previousStartDate, previousEndDate, period, documentTypes, statuses),
    ]);

    // حساب التغييرات
    const currentTotals = this.calculateTotals(currentData);
    const previousTotals = this.calculateTotals(previousData);

    const percentageChange = {
      totalSales: this.calculatePercentageChange(currentTotals.totalSales, previousTotals.totalSales),
      invoiceCount: this.calculatePercentageChange(
        currentTotals.invoiceCount,
        previousTotals.invoiceCount
      ),
      averageValue: this.calculatePercentageChange(
        currentTotals.averageValue,
        previousTotals.averageValue
      ),
    };

    return {
      currentPeriod: currentData,
      previousPeriod: previousData,
      percentageChange,
    };
  }

  /**
   * تصدير التقرير إلى Excel
   */
  static async exportToExcel(data: ReportData[], filename: string): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('تقرير المبيعات');

    // تعريف الأعمدة
    worksheet.columns = [
      { header: 'التاريخ', key: 'date', width: 15 },
      { header: 'إجمالي المبيعات', key: 'totalSales', width: 20 },
      { header: 'إجمالي الضريبة', key: 'totalTax', width: 20 },
      { header: 'عدد الفواتير', key: 'invoiceCount', width: 15 },
      { header: 'متوسط القيمة', key: 'averageValue', width: 20 },
    ];

    // إضافة البيانات
    data.forEach((row) => {
      worksheet.addRow({
        date: format(new Date(row.date), 'yyyy-MM-dd'),
        totalSales: formatCurrency(row.totalSales),
        totalTax: formatCurrency(row.totalTax),
        invoiceCount: row.invoiceCount,
        averageValue: formatCurrency(row.averageValue),
      });
    });

    // تنسيق الجدول
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).alignment = { horizontal: 'center' };

    // إنشاء الملف
    return await workbook.xlsx.writeBuffer();
  }

  /**
   * تصدير التقرير إلى PDF
   */
  static async exportToPdf(data: ReportData[], filename: string): Promise<Buffer> {
    return new Promise((resolve) => {
      const chunks: Buffer[] = [];
      const doc = new PDFDocument({ size: 'A4', margin: 50 });

      doc.on('data', chunks.push.bind(chunks));
      doc.on('end', () => {
        const result = Buffer.concat(chunks);
        resolve(result);
      });

      // إضافة العنوان
      doc.fontSize(18).text('تقرير المبيعات', { align: 'center' });
      doc.moveDown();

      // إنشاء الجدول
      const tableTop = 150;
      const rowHeight = 30;
      let currentTop = tableTop;

      // رؤوس الأعمدة
      doc.fontSize(12);
      doc.text('التاريخ', 50, currentTop);
      doc.text('إجمالي المبيعات', 150, currentTop);
      doc.text('إجمالي الضريبة', 250, currentTop);
      doc.text('عدد الفواتير', 350, currentTop);
      doc.text('متوسط القيمة', 450, currentTop);

      currentTop += rowHeight;

      // إضافة البيانات
      data.forEach((row) => {
        if (currentTop > 700) {
          doc.addPage();
          currentTop = 50;
        }

        doc.text(format(new Date(row.date), 'yyyy-MM-dd'), 50, currentTop);
        doc.text(formatCurrency(row.totalSales), 150, currentTop);
        doc.text(formatCurrency(row.totalTax), 250, currentTop);
        doc.text(row.invoiceCount.toString(), 350, currentTop);
        doc.text(formatCurrency(row.averageValue), 450, currentTop);

        currentTop += rowHeight;
      });

      doc.end();
    });
  }

  /**
   * استرجاع بيانات فترة معينة
   */
  private static async getPeriodData(
    startDate: Date,
    endDate: Date,
    period: 'daily' | 'weekly' | 'monthly',
    documentTypes?: string[],
    statuses?: InvoiceStatus[]
  ): Promise<ReportData[]> {
    const invoices = await prisma.invoice.findMany({
      where: {
        dateTimeIssued: {
          gte: startDate,
          lte: endDate,
        },
        ...(documentTypes && { documentType: { in: documentTypes } }),
        ...(statuses && { status: { in: statuses } }),
      },
      orderBy: {
        dateTimeIssued: 'asc',
      },
    });

    return this.aggregateData(invoices, period);
  }

  /**
   * تجميع البيانات حسب الفترة
   */
  private static aggregateData(invoices: Invoice[], period: 'daily' | 'weekly' | 'monthly'): ReportData[] {
    const groupedData = new Map<string, ReportData>();

    invoices.forEach((invoice) => {
      const date = new Date(invoice.dateTimeIssued);
      let key: string;

      switch (period) {
        case 'daily':
          key = format(date, 'yyyy-MM-dd');
          break;
        case 'weekly':
          key = format(date, 'yyyy-[W]ww');
          break;
        case 'monthly':
          key = format(date, 'yyyy-MM');
          break;
      }

      if (!groupedData.has(key)) {
        groupedData.set(key, {
          date: key,
          totalSales: 0,
          totalTax: 0,
          invoiceCount: 0,
          averageValue: 0,
        });
      }

      const group = groupedData.get(key)!;
      group.totalSales += invoice.totalAmount;
      group.totalTax += invoice.totalTaxAmount;
      group.invoiceCount += 1;
    });

    // حساب المتوسطات
    groupedData.forEach((group) => {
      group.averageValue = group.totalSales / group.invoiceCount;
    });

    return Array.from(groupedData.values());
  }

  /**
   * حساب المجاميع
   */
  private static calculateTotals(data: ReportData[]) {
    const totalSales = data.reduce((sum, row) => sum + row.totalSales, 0);
    const invoiceCount = data.reduce((sum, row) => sum + row.invoiceCount, 0);

    return {
      totalSales,
      invoiceCount,
      averageValue: totalSales / invoiceCount,
    };
  }

  /**
   * حساب نسبة التغيير
   */
  private static calculatePercentageChange(current: number, previous: number): number {
    if (previous === 0) return 100;
    return ((current - previous) / previous) * 100;
  }
}