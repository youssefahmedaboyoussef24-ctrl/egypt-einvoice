import { PrismaClient } from '@prisma/client';
import DatabaseManager from '../../src/config/dbManager';

/**
 * إعداد قاعدة بيانات الاختبار
 */
export async function setupTestDatabase() {
  const prisma = DatabaseManager.getInstance().getPrismaClient();
  
  // إنشاء بيانات الإعداد الافتراضية للاختبار
  await prisma.settings.create({
    data: {
      apiVersion: 'v1.0',
      clientId: 'test-client-id',
      clientSecret: 'test-client-secret',
      environment: 'test',
      lastSync: new Date(),
      token: null,
      tokenExpiry: null
    }
  });
}

/**
 * تنظيف قاعدة بيانات الاختبار
 */
export async function cleanupTestDatabase() {
  const prisma = DatabaseManager.getInstance().getPrismaClient();
  
  // حذف جميع البيانات من جداول الاختبار
  await prisma.settings.deleteMany();
  // إضافة المزيد من عمليات التنظيف حسب الحاجة
}