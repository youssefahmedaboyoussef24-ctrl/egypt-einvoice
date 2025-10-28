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
exports.PathManager = void 0;
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
class PathManager {
    constructor() {
        // تحديد المسار الرئيسي للبرنامج
        const appPath = isDevelopment() ? process.cwd() : path.dirname(electron_1.app.getPath('exe'));
        // إنشاء المسارات
        this.databasesPath = path.join(appPath, 'databases');
        this.backupsPath = path.join(appPath, 'backups');
        // إنشاء المجلدات إذا لم تكن موجودة
        this.initializePaths();
    }
    static getInstance() {
        if (!PathManager.instance) {
            PathManager.instance = new PathManager();
        }
        return PathManager.instance;
    }
    initializePaths() {
        this.createDirectoryWithReadme(this.databasesPath, 'مجلد قواعد البيانات\n' +
            '=================\n\n' +
            'يحتوي هذا المجلد على قواعد بيانات الشركات.\n' +
            'كل ملف .db يمثل قاعدة بيانات شركة واحدة.\n' +
            'يمكنك عمل نسخة احتياطية من هذا المجلد للحفاظ على بياناتك.\n');
        this.createDirectoryWithReadme(this.backupsPath, 'مجلد النسخ الاحتياطية\n' +
            '==================\n\n' +
            'يحتوي هذا المجلد على النسخ الاحتياطية التلقائية لقواعد البيانات.\n' +
            'يتم إنشاء نسخة احتياطية جديدة كل يوم تلقائياً.\n');
    }
    createDirectoryWithReadme(dirPath, readmeContent) {
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
            // إنشاء ملف README
            const readmePath = path.join(dirPath, 'README.txt');
            fs.writeFileSync(readmePath, readmeContent, 'utf8');
        }
    }
    getDatabasesPath() {
        return this.databasesPath;
    }
    getBackupsPath() {
        return this.backupsPath;
    }
    getDatabasePath(companyName) {
        const dbName = `einvoice_${companyName.toLowerCase().replace(/\s+/g, '_')}.db`;
        return path.join(this.databasesPath, dbName);
    }
}
exports.PathManager = PathManager;
function isDevelopment() {
    return process.env.NODE_ENV === 'development' || process.env.DEBUG_PROD === 'true';
}
