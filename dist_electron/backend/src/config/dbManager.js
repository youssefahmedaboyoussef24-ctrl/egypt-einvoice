"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
// تحديد مسار قواعد البيانات
const getDatabasePath = () => {
    let dbPath;
    // Check if we're running in Electron
    try {
        // Try to require electron in a way that won't fail parsing if it's not available
        const electron = require('electron');
        if (electron && electron.app) {
            dbPath = path.join(electron.app.getAppPath(), 'databases');
        }
        else {
            throw new Error('Not in Electron main process');
        }
    }
    catch (e) {
        // Fallback for non-Electron environment (backend server)
        dbPath = path.join(process.cwd(), 'databases');
    }
    // إنشاء المجلد إذا لم يكن موجوداً
    if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
    }
    // إنشاء ملف README للمستخدمين
    const readmePath = path.join(dbPath, 'README.txt');
    if (!fs.existsSync(readmePath)) {
        fs.writeFileSync(readmePath, 'هذا المجلد يحتوي على قواعد بيانات الشركات.\n' +
            'يمكنك عمل نسخة احتياطية من هذا المجلد للحفاظ على بياناتك.\n' +
            'كل ملف .db يمثل قاعدة بيانات لشركة واحدة.\n');
    }
    return dbPath;
};
/**
 * Database Manager for handling multiple company databases
 * مدير قواعد البيانات للتعامل مع قواعد بيانات الشركات المتعددة
 */
const events_1 = require("events");
class DatabaseManager extends events_1.EventEmitter {
    constructor() {
        super();
        this.currentCompany = null;
        this.prisma = new client_1.PrismaClient();
    }
    static getInstance() {
        if (!DatabaseManager.instance) {
            DatabaseManager.instance = new DatabaseManager();
        }
        return DatabaseManager.instance;
    }
    /**
     * Create a new database for a company
     * إنشاء قاعدة بيانات جديدة للشركة
     */
    async createCompanyDB(companyName) {
        try {
            const dbsDir = getDatabasePath();
            console.log('Creating database in directory:', dbsDir);
            if (!fs.existsSync(dbsDir)) {
                console.log('Creating databases directory');
                fs.mkdirSync(dbsDir, { recursive: true });
            }
            const dbName = `einvoice_${companyName.toLowerCase().replace(/\s+/g, '_')}.db`;
            const dbPath = path.join(dbsDir, dbName);
            console.log('Creating database file:', dbPath);
            const databaseUrl = `file:${dbPath}`;
            const newPrisma = new client_1.PrismaClient({
                datasources: {
                    db: {
                        url: databaseUrl
                    }
                }
            });
            fs.writeFileSync(dbPath, '');
            await this.cleanDatabase(newPrisma);
            // إنشاء شركة جديدة
            const company = await newPrisma.company.create({
                data: {
                    name: companyName,
                    taxNumber: `TAX-${Date.now()}`,
                    address: '',
                    isActive: true
                }
            });
            // إنشاء الحسابات الأساسية مع companyId
            await newPrisma.account.createMany({
                data: [
                    { name: 'Cash and Bank', type: 'Asset', balance: 0, companyId: company.id },
                    { name: 'Accounts Receivable', type: 'Asset', balance: 0, companyId: company.id },
                    { name: 'Inventory', type: 'Asset', balance: 0, companyId: company.id },
                    { name: 'Accounts Payable', type: 'Liability', balance: 0, companyId: company.id },
                    { name: "Owner's Equity", type: 'Equity', balance: 0, companyId: company.id },
                    { name: 'Sales Revenue', type: 'Revenue', balance: 0, companyId: company.id },
                    { name: 'Cost of Goods Sold', type: 'Expense', balance: 0, companyId: company.id }
                ]
            });
            // إنشاء الفئات والسجلات الأساسية الفارغة مع companyId
            await newPrisma.product.createMany({ data: [] });
            await newPrisma.customer.createMany({ data: [] });
            await newPrisma.supplier.createMany({ data: [] });
            await newPrisma.invoice.createMany({ data: [] });
            await newPrisma.user.createMany({ data: [] });
            await newPrisma.transaction.createMany({ data: [] });
            await newPrisma.journal.createMany({ data: [] });
            // إضافة الإعدادات الأساسية فقط مع companyId
            await newPrisma.settings.create({
                data: {
                    companyId: company.id,
                    language: 'ar',
                    theme: 'light',
                    currency: 'EGP'
                }
            });
            await newPrisma.$disconnect();
            await new Promise(resolve => setTimeout(resolve, 1000));
            if (!fs.existsSync(dbPath)) {
                throw new Error('Database file was not created successfully');
            }
            console.log('Database created successfully:', dbPath);
            return true;
        }
        catch (error) {
            console.error('Error creating company database:', error);
            const dbPath = path.join(getDatabasePath(), `einvoice_${companyName.toLowerCase().replace(/\s+/g, '_')}.db`);
            if (fs.existsSync(dbPath)) {
                try {
                    fs.unlinkSync(dbPath);
                    console.log('Cleaned up failed database file:', dbPath);
                }
                catch (cleanupError) {
                    console.error('Error cleaning up failed database:', cleanupError);
                }
            }
            return false;
        }
    }
    /**
     * Switch to a specific company's database
     * التبديل إلى قاعدة بيانات شركة محددة
     */
    async switchCompanyDB(companyName) {
        try {
            const dbName = `einvoice_${companyName.toLowerCase().replace(/\s+/g, '_')}.db`;
            const dbPath = path.join(getDatabasePath(), dbName);
            // التحقق من وجود قاعدة البيانات
            if (!fs.existsSync(dbPath)) {
                console.error('Database does not exist:', dbPath);
                return false;
            }
            // إغلاق جميع الاتصالات القائمة
            await this.prisma.$disconnect();
            // تنظيف الـ cache
            await this.clearPrismaCache();
            // تحديث URL الاتصال
            process.env.DATABASE_URL = `file:${dbPath}`;
            // إعادة إنشاء عميل Prisma جديد
            this.prisma = new client_1.PrismaClient({
                log: ['query', 'error', 'warn'],
                datasources: {
                    db: {
                        url: process.env.DATABASE_URL
                    }
                }
            });
            // اختبار الاتصال الجديد
            await this.prisma.$connect();
            // تحديث الشركة الحالية
            this.currentCompany = companyName;
            // تنظيف البيانات إذا لزم الأمر
            await this.cleanCompanyData();
            // إرسال إشعار بتغيير قاعدة البيانات
            this.emitDatabaseChange(companyName);
            return true;
        }
        catch (error) {
            console.error('Error switching database:', error);
            return false;
        }
    }
    /**
     * Get the current Prisma client
     * الحصول على عميل Prisma الحالي
     */
    getPrismaClient() {
        return this.prisma;
    }
    /**
     * Get current company name
     * الحصول على اسم الشركة الحالية
     */
    getCurrentCompany() {
        return this.currentCompany;
    }
    /**
     * Clean company data if needed
     * تنظيف بيانات الشركة إذا لزم الأمر
     */
    async cleanCompanyData() {
        try {
            // فحص ما إذا كانت البيانات تحتاج إلى تنظيف
            const company = await this.prisma.company.findFirst({ where: { name: this.currentCompany || '' } });
            if (!company)
                return;
            // لا حاجة لتعريف settings هنا
            // حذف جميع البيانات ما عدا إعدادات المستخدمين
            await this.prisma.invoice.deleteMany({ where: { companyId: company.id } });
            await this.prisma.product.deleteMany({ where: { companyId: company.id } });
            await this.prisma.customer.deleteMany({ where: { companyId: company.id } });
            await this.prisma.supplier.deleteMany({ where: { companyId: company.id } });
            await this.prisma.transaction.deleteMany({ where: { companyId: company.id } });
            // تحديث الإعدادات
            await this.prisma.settings.upsert({
                where: { companyId: company.id },
                create: {
                    companyId: company.id,
                    language: 'ar',
                    theme: 'light',
                    currency: 'EGP'
                },
                update: {
                    language: 'ar',
                    theme: 'light',
                    currency: 'EGP'
                }
            });
        }
        catch (error) {
            console.error('Error cleaning company data:', error);
        }
    }
    /**
     * تنظيف الـ cache الخاص بـ Prisma
     */
    async clearPrismaCache() {
        try {
            await this.prisma.$disconnect();
        }
        catch (error) {
            console.error('Error clearing Prisma cache:', error);
        }
    }
    /**
     * Clean all data from a database
     * تنظيف جميع البيانات من قاعدة البيانات
     */
    async cleanDatabase(prismaClient) {
        try {
            console.log('Starting database cleanup...');
            // حذف جميع البيانات بالترتيب الصحيح لتجنب مشاكل العلاقات
            await prismaClient.$transaction([
                prismaClient.invoice.deleteMany(),
                prismaClient.journal.deleteMany(),
                prismaClient.transaction.deleteMany(),
                prismaClient.product.deleteMany(),
                prismaClient.customer.deleteMany(),
                prismaClient.supplier.deleteMany(),
                prismaClient.user.deleteMany(),
                prismaClient.account.deleteMany(),
                prismaClient.settings.deleteMany()
            ]);
            console.log('Database cleaned successfully');
        }
        catch (error) {
            console.error('Error cleaning database:', error);
            throw error;
        }
    }
    /**
     * إرسال إشعار بتغيير قاعدة البيانات
     */
    emitDatabaseChange(companyName) {
        this.emit('database:changed', {
            previousCompany: this.currentCompany,
            newCompany: companyName,
            timestamp: new Date().toISOString()
        });
    }
    /**
     * الاستماع لتغييرات قاعدة البيانات
     */
    onDatabaseChange(callback) {
        this.on('database:changed', callback);
    }
}
exports.default = DatabaseManager;
