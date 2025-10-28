"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var path = require("path");
var fs = require("fs");
// تحديد مسار قواعد البيانات
var getDatabasePath = function () {
    var dbPath;
    // Check if we're running in Electron
    try {
        // Try to require electron in a way that won't fail parsing if it's not available
        var electron = require('electron');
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
    var readmePath = path.join(dbPath, 'README.txt');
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
var events_1 = require("events");
var DatabaseManager = /** @class */ (function (_super) {
    __extends(DatabaseManager, _super);
    function DatabaseManager() {
        var _this = _super.call(this) || this;
        _this.currentCompany = null;
        _this.prisma = new client_1.PrismaClient();
        return _this;
    }
    DatabaseManager.getInstance = function () {
        if (!DatabaseManager.instance) {
            DatabaseManager.instance = new DatabaseManager();
        }
        return DatabaseManager.instance;
    };
    /**
     * Create a new database for a company
     * إنشاء قاعدة بيانات جديدة للشركة
     */
    DatabaseManager.prototype.createCompanyDB = function (companyName) {
        return __awaiter(this, void 0, void 0, function () {
            var dbsDir, dbName, dbPath, databaseUrl, newPrisma, company, error_1, dbPath;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 14, , 15]);
                        dbsDir = getDatabasePath();
                        console.log('Creating database in directory:', dbsDir);
                        if (!fs.existsSync(dbsDir)) {
                            console.log('Creating databases directory');
                            fs.mkdirSync(dbsDir, { recursive: true });
                        }
                        dbName = "einvoice_".concat(companyName.toLowerCase().replace(/\s+/g, '_'), ".db");
                        dbPath = path.join(dbsDir, dbName);
                        console.log('Creating database file:', dbPath);
                        databaseUrl = "file:".concat(dbPath);
                        newPrisma = new client_1.PrismaClient({
                            datasources: {
                                db: {
                                    url: databaseUrl
                                }
                            }
                        });
                        fs.writeFileSync(dbPath, '');
                        return [4 /*yield*/, this.cleanDatabase(newPrisma)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, newPrisma.company.create({
                                data: {
                                    name: companyName,
                                    taxNumber: "TAX-".concat(Date.now()),
                                    address: '',
                                    isActive: true
                                }
                            })];
                    case 2:
                        company = _a.sent();
                        // إنشاء الحسابات الأساسية مع companyId
                        return [4 /*yield*/, newPrisma.account.createMany({
                                data: [
                                    { name: 'Cash and Bank', type: 'Asset', balance: 0, companyId: company.id },
                                    { name: 'Accounts Receivable', type: 'Asset', balance: 0, companyId: company.id },
                                    { name: 'Inventory', type: 'Asset', balance: 0, companyId: company.id },
                                    { name: 'Accounts Payable', type: 'Liability', balance: 0, companyId: company.id },
                                    { name: "Owner's Equity", type: 'Equity', balance: 0, companyId: company.id },
                                    { name: 'Sales Revenue', type: 'Revenue', balance: 0, companyId: company.id },
                                    { name: 'Cost of Goods Sold', type: 'Expense', balance: 0, companyId: company.id }
                                ]
                            })];
                    case 3:
                        // إنشاء الحسابات الأساسية مع companyId
                        _a.sent();
                        // إنشاء الفئات والسجلات الأساسية الفارغة مع companyId
                        return [4 /*yield*/, newPrisma.product.createMany({ data: [] })];
                    case 4:
                        // إنشاء الفئات والسجلات الأساسية الفارغة مع companyId
                        _a.sent();
                        return [4 /*yield*/, newPrisma.customer.createMany({ data: [] })];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, newPrisma.supplier.createMany({ data: [] })];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, newPrisma.invoice.createMany({ data: [] })];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, newPrisma.user.createMany({ data: [] })];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, newPrisma.transaction.createMany({ data: [] })];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, newPrisma.journal.createMany({ data: [] })];
                    case 10:
                        _a.sent();
                        // إضافة الإعدادات الأساسية فقط مع companyId
                        return [4 /*yield*/, newPrisma.settings.create({
                                data: {
                                    companyId: company.id,
                                    language: 'ar',
                                    theme: 'light',
                                    currency: 'EGP'
                                }
                            })];
                    case 11:
                        // إضافة الإعدادات الأساسية فقط مع companyId
                        _a.sent();
                        return [4 /*yield*/, newPrisma.$disconnect()];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, 1000); })];
                    case 13:
                        _a.sent();
                        if (!fs.existsSync(dbPath)) {
                            throw new Error('Database file was not created successfully');
                        }
                        console.log('Database created successfully:', dbPath);
                        return [2 /*return*/, true];
                    case 14:
                        error_1 = _a.sent();
                        console.error('Error creating company database:', error_1);
                        dbPath = path.join(getDatabasePath(), "einvoice_".concat(companyName.toLowerCase().replace(/\s+/g, '_'), ".db"));
                        if (fs.existsSync(dbPath)) {
                            try {
                                fs.unlinkSync(dbPath);
                                console.log('Cleaned up failed database file:', dbPath);
                            }
                            catch (cleanupError) {
                                console.error('Error cleaning up failed database:', cleanupError);
                            }
                        }
                        return [2 /*return*/, false];
                    case 15: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Switch to a specific company's database
     * التبديل إلى قاعدة بيانات شركة محددة
     */
    DatabaseManager.prototype.switchCompanyDB = function (companyName) {
        return __awaiter(this, void 0, void 0, function () {
            var dbName, dbPath, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 5, , 6]);
                        dbName = "einvoice_".concat(companyName.toLowerCase().replace(/\s+/g, '_'), ".db");
                        dbPath = path.join(getDatabasePath(), dbName);
                        // التحقق من وجود قاعدة البيانات
                        if (!fs.existsSync(dbPath)) {
                            console.error('Database does not exist:', dbPath);
                            return [2 /*return*/, false];
                        }
                        // إغلاق جميع الاتصالات القائمة
                        return [4 /*yield*/, this.prisma.$disconnect()];
                    case 1:
                        // إغلاق جميع الاتصالات القائمة
                        _a.sent();
                        // تنظيف الـ cache
                        return [4 /*yield*/, this.clearPrismaCache()];
                    case 2:
                        // تنظيف الـ cache
                        _a.sent();
                        // تحديث URL الاتصال
                        process.env.DATABASE_URL = "file:".concat(dbPath);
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
                        return [4 /*yield*/, this.prisma.$connect()];
                    case 3:
                        // اختبار الاتصال الجديد
                        _a.sent();
                        // تحديث الشركة الحالية
                        this.currentCompany = companyName;
                        // تنظيف البيانات إذا لزم الأمر
                        return [4 /*yield*/, this.cleanCompanyData()];
                    case 4:
                        // تنظيف البيانات إذا لزم الأمر
                        _a.sent();
                        // إرسال إشعار بتغيير قاعدة البيانات
                        this.emitDatabaseChange(companyName);
                        return [2 /*return*/, true];
                    case 5:
                        error_2 = _a.sent();
                        console.error('Error switching database:', error_2);
                        return [2 /*return*/, false];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get the current Prisma client
     * الحصول على عميل Prisma الحالي
     */
    DatabaseManager.prototype.getPrismaClient = function () {
        return this.prisma;
    };
    /**
     * Get current company name
     * الحصول على اسم الشركة الحالية
     */
    DatabaseManager.prototype.getCurrentCompany = function () {
        return this.currentCompany;
    };
    /**
     * Clean company data if needed
     * تنظيف بيانات الشركة إذا لزم الأمر
     */
    DatabaseManager.prototype.cleanCompanyData = function () {
        return __awaiter(this, void 0, void 0, function () {
            var company, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 8, , 9]);
                        return [4 /*yield*/, this.prisma.company.findFirst({ where: { name: this.currentCompany || '' } })];
                    case 1:
                        company = _a.sent();
                        if (!company)
                            return [2 /*return*/];
                        // لا حاجة لتعريف settings هنا
                        // حذف جميع البيانات ما عدا إعدادات المستخدمين
                        return [4 /*yield*/, this.prisma.invoice.deleteMany({ where: { companyId: company.id } })];
                    case 2:
                        // لا حاجة لتعريف settings هنا
                        // حذف جميع البيانات ما عدا إعدادات المستخدمين
                        _a.sent();
                        return [4 /*yield*/, this.prisma.product.deleteMany({ where: { companyId: company.id } })];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, this.prisma.customer.deleteMany({ where: { companyId: company.id } })];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, this.prisma.supplier.deleteMany({ where: { companyId: company.id } })];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, this.prisma.transaction.deleteMany({ where: { companyId: company.id } })];
                    case 6:
                        _a.sent();
                        // تحديث الإعدادات
                        return [4 /*yield*/, this.prisma.settings.upsert({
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
                            })];
                    case 7:
                        // تحديث الإعدادات
                        _a.sent();
                        return [3 /*break*/, 9];
                    case 8:
                        error_3 = _a.sent();
                        console.error('Error cleaning company data:', error_3);
                        return [3 /*break*/, 9];
                    case 9: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * تنظيف الـ cache الخاص بـ Prisma
     */
    DatabaseManager.prototype.clearPrismaCache = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.prisma.$disconnect()];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_4 = _a.sent();
                        console.error('Error clearing Prisma cache:', error_4);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Clean all data from a database
     * تنظيف جميع البيانات من قاعدة البيانات
     */
    DatabaseManager.prototype.cleanDatabase = function (prismaClient) {
        return __awaiter(this, void 0, void 0, function () {
            var error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        console.log('Starting database cleanup...');
                        // حذف جميع البيانات بالترتيب الصحيح لتجنب مشاكل العلاقات
                        return [4 /*yield*/, prismaClient.$transaction([
                                prismaClient.invoice.deleteMany(),
                                prismaClient.journal.deleteMany(),
                                prismaClient.transaction.deleteMany(),
                                prismaClient.product.deleteMany(),
                                prismaClient.customer.deleteMany(),
                                prismaClient.supplier.deleteMany(),
                                prismaClient.user.deleteMany(),
                                prismaClient.account.deleteMany(),
                                prismaClient.settings.deleteMany()
                            ])];
                    case 1:
                        // حذف جميع البيانات بالترتيب الصحيح لتجنب مشاكل العلاقات
                        _a.sent();
                        console.log('Database cleaned successfully');
                        return [3 /*break*/, 3];
                    case 2:
                        error_5 = _a.sent();
                        console.error('Error cleaning database:', error_5);
                        throw error_5;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * إرسال إشعار بتغيير قاعدة البيانات
     */
    DatabaseManager.prototype.emitDatabaseChange = function (companyName) {
        this.emit('database:changed', {
            previousCompany: this.currentCompany,
            newCompany: companyName,
            timestamp: new Date().toISOString()
        });
    };
    /**
     * الاستماع لتغييرات قاعدة البيانات
     */
    DatabaseManager.prototype.onDatabaseChange = function (callback) {
        this.on('database:changed', callback);
    };
    return DatabaseManager;
}(events_1.EventEmitter));
exports.default = DatabaseManager;
