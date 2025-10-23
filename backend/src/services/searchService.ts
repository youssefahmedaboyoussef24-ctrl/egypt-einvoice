import { PrismaClient, Prisma } from '@prisma/client';
import DatabaseManager from '../config/dbManager';
import { isValid, subDays, subMonths, subYears } from 'date-fns';
import logger from '../config/logger';

export interface SearchFilters {
  // فلاتر البحث الأساسية
  keyword?: string;              // كلمة البحث العامة
  dateFrom?: string | Date;      // تاريخ البداية
  dateTo?: string | Date;        // تاريخ النهاية
  dateRange?: string;            // نطاق تاريخ نسبي (today, week, month, year)
  
  // فلاتر المستندات
  documentTypes?: string[];      // أنواع المستندات
  statuses?: string[];          // حالات المستندات
  internalIds?: string[];       // الأرقام الداخلية
  
  // فلاتر الأطراف
  issuerId?: string;            // معرف المصدر
  receiverId?: string;          // معرف المستلم
  
  // فلاتر القيم المالية
  amountMin?: number;           // الحد الأدنى للقيمة
  amountMax?: number;           // الحد الأقصى للقيمة
  
  // فلاتر التصنيف
  taxTypes?: string[];          // أنواع الضرائب
  activityCodes?: string[];     // رموز النشاط
  
  // خيارات الترتيب والتصفح
  sortBy?: string;              // حقل الترتيب
  sortOrder?: 'asc' | 'desc';   // اتجاه الترتيب
  page?: number;                // رقم الصفحة
  pageSize?: number;            // حجم الصفحة
}

export interface SearchResult {
  items: any[];                 // نتائج البحث
  total: number;                // إجمالي النتائج
  page: number;                 // الصفحة الحالية
  pageSize: number;            // حجم الصفحة
  totalPages: number;          // إجمالي الصفحات
}

/**
 * خدمة البحث المتقدم في الفواتير والمستندات
 */
export class SearchService {
  private static instance: SearchService;
  private readonly prisma: PrismaClient;

  private constructor() {
    this.prisma = DatabaseManager.getInstance().getPrismaClient();
  }

  public static getInstance(): SearchService {
    if (!SearchService.instance) {
      SearchService.instance = new SearchService();
    }
    return SearchService.instance;
  }

  /**
   * تنفيذ بحث متقدم باستخدام الفلاتر
   */
  public async search(filters: SearchFilters): Promise<SearchResult> {
    try {
      // بناء شروط البحث
      const where = this.buildWhereClause(filters);
      
      // إعداد خيارات الترتيب والتصفح
      const page = filters.page || 1;
      const pageSize = filters.pageSize || 20;
      const skip = (page - 1) * pageSize;

      // تنفيذ البحث مع العد الإجمالي
      const [items, total] = await Promise.all([
        this.prisma.document.findMany({
          where,
          orderBy: this.buildOrderBy(filters),
          skip,
          take: pageSize,
          include: {
            responses: true,
            // items: true
          }
        }),
        this.prisma.document.count({ where })
      ]);

      const totalPages = Math.ceil(total / pageSize);

      logger.debug('Search executed', {
        filters,
        totalResults: total,
        page,
        pageSize
      });

      return {
        items,
        total,
        page,
        pageSize,
        totalPages
      };
    } catch (error) {
      logger.error('Search failed', { filters, error });
      throw error;
    }
  }

  /**
   * بناء شروط البحث
   */
  private buildWhereClause(filters: SearchFilters): Prisma.DocumentWhereInput {
    const where: Prisma.DocumentWhereInput = {};
    const conditions: any[] = [];

    // معالجة الكلمة المفتاحية
    if (filters.keyword) {
      conditions.push({
        OR: [
          { internalId: { contains: filters.keyword, mode: 'insensitive' } },
          { receiverId: { contains: filters.keyword, mode: 'insensitive' } },
          { issuerId: { contains: filters.keyword, mode: 'insensitive' } },
          { 
            items: {
              some: {
                description: { contains: filters.keyword, mode: 'insensitive' }
              }
            }
          }
        ]
      });
    }

    // معالجة نطاق التاريخ
    const dateRange = this.parseDateRange(filters);
    if (dateRange) {
      conditions.push({
        dateTimeIssued: {
          gte: dateRange.from,
          lte: dateRange.to
        }
      });
    }

    // فلاتر المستندات
    if (filters.documentTypes?.length) {
      conditions.push({ documentType: { in: filters.documentTypes } });
    }
    if (filters.statuses?.length) {
      conditions.push({ status: { in: filters.statuses } });
    }
    if (filters.internalIds?.length) {
      conditions.push({ internalId: { in: filters.internalIds } });
    }

    // فلاتر الأطراف
    if (filters.issuerId) {
      conditions.push({ issuerId: filters.issuerId });
    }
    if (filters.receiverId) {
      conditions.push({ receiverId: filters.receiverId });
    }

    // فلاتر القيم المالية
    if (filters.amountMin !== undefined || filters.amountMax !== undefined) {
      const amountCondition: any = {};
      if (filters.amountMin !== undefined) {
        amountCondition.gte = filters.amountMin;
      }
      if (filters.amountMax !== undefined) {
        amountCondition.lte = filters.amountMax;
      }
      conditions.push({ totalAmount: amountCondition });
    }

    // فلاتر التصنيف
    if (filters.taxTypes?.length) {
      conditions.push({
        items: {
          some: {
            taxType: { in: filters.taxTypes }
          }
        }
      });
    }
    if (filters.activityCodes?.length) {
      conditions.push({ taxpayerActivityCode: { in: filters.activityCodes } });
    }

    // دمج جميع الشروط
    if (conditions.length > 0) {
      where.AND = conditions;
    }

    return where;
  }

  /**
   * بناء خيارات الترتيب
   */
  private buildOrderBy(filters: SearchFilters): any {
    const defaultSort = { dateTimeIssued: 'desc' };
    
    if (!filters.sortBy) {
      return defaultSort;
    }

    // تعيين حقول الترتيب المسموح بها
    const allowedSortFields = new Set([
      'dateTimeIssued',
      'totalAmount',
      'status',
      'documentType',
  'internalId'
    ]);

    if (!allowedSortFields.has(filters.sortBy)) {
      return defaultSort;
    }

    return {
      [filters.sortBy]: filters.sortOrder || 'desc'
    };
  }

  /**
   * معالجة نطاق التاريخ
   */
  private parseDateRange(filters: SearchFilters): { from: Date; to: Date } | null {
    const now = new Date();
    now.setHours(23, 59, 59, 999);

    // معالجة التواريخ المحددة
    if (filters.dateFrom || filters.dateTo) {
      const from = filters.dateFrom ? new Date(filters.dateFrom) : new Date(0);
      const to = filters.dateTo ? new Date(filters.dateTo) : now;
      
      if (isValid(from) && isValid(to)) {
        return { from, to };
      }
    }

    // معالجة النطاق النسبي
    if (filters.dateRange) {
      const to = now;
      let from: Date;

      switch (filters.dateRange) {
        case 'today':
          from = new Date(now.setHours(0, 0, 0, 0));
          break;
        case 'week':
          from = subDays(now, 7);
          break;
        case 'month':
          from = subMonths(now, 1);
          break;
        case 'year':
          from = subYears(now, 1);
          break;
        default:
          return null;
      }

      return { from, to };
    }

    return null;
  }

  /**
   * الحصول على الإحصائيات المجمعة للبحث
   */
  public async getSearchStats(filters: SearchFilters): Promise<any> {
    const where = this.buildWhereClause(filters);

    const stats = await this.prisma.document.aggregate({
      where,
      _count: {
        _all: true
      },
      _sum: {
        totalAmount: true,
        totalSales: true,
        totalDiscount: true
      },
      _avg: {
        totalAmount: true
      }
    });

    return {
      totalDocuments: stats._count._all,
      totalAmount: stats._sum.totalAmount,
      totalSales: stats._sum.totalSales,
      totalDiscount: stats._sum.totalDiscount,
      averageAmount: stats._avg.totalAmount
    };
  }
}