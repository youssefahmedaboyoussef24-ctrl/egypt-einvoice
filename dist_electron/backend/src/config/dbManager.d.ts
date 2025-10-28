import { PrismaClient } from '@prisma/client';
/**
 * Database Manager for handling multiple company databases
 * مدير قواعد البيانات للتعامل مع قواعد بيانات الشركات المتعددة
 */
import { EventEmitter } from 'events';
declare class DatabaseManager extends EventEmitter {
    private static instance;
    private prisma;
    private currentCompany;
    private constructor();
    static getInstance(): DatabaseManager;
    /**
     * Create a new database for a company
     * إنشاء قاعدة بيانات جديدة للشركة
     */
    createCompanyDB(companyName: string): Promise<boolean>;
    /**
     * Switch to a specific company's database
     * التبديل إلى قاعدة بيانات شركة محددة
     */
    switchCompanyDB(companyName: string): Promise<boolean>;
    /**
     * Get the current Prisma client
     * الحصول على عميل Prisma الحالي
     */
    getPrismaClient(): PrismaClient;
    /**
     * Get current company name
     * الحصول على اسم الشركة الحالية
     */
    getCurrentCompany(): string | null;
    /**
     * Clean company data if needed
     * تنظيف بيانات الشركة إذا لزم الأمر
     */
    private cleanCompanyData;
    /**
     * تنظيف الـ cache الخاص بـ Prisma
     */
    private clearPrismaCache;
    /**
     * Clean all data from a database
     * تنظيف جميع البيانات من قاعدة البيانات
     */
    private cleanDatabase;
    /**
     * إرسال إشعار بتغيير قاعدة البيانات
     */
    private emitDatabaseChange;
    /**
     * الاستماع لتغييرات قاعدة البيانات
     */
    onDatabaseChange(callback: (data: any) => void): void;
}
export default DatabaseManager;
