"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupLicenseHandlers = setupLicenseHandlers;
const electron_1 = require("electron");
const crypto_1 = __importDefault(require("crypto"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const electron_2 = require("electron");
class LicenseStorage {
    constructor() {
        this.algorithm = 'aes-256-gcm';
        // استخدام معرف فريد للجهاز لتشفير البيانات
        this.encryptionKey = this.getMachineKey();
        this.licensePath = path_1.default.join(electron_2.app.getPath('userData'), 'license.dat');
    }
    // حفظ الترخيص بشكل مشفر
    async saveLicense(license) {
        const iv = crypto_1.default.randomBytes(16);
        const cipher = crypto_1.default.createCipheriv(this.algorithm, Buffer.from(this.encryptionKey), iv);
        let encrypted = cipher.update(JSON.stringify(license), 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag();
        const data = {
            iv: iv.toString('hex'),
            content: encrypted,
            authTag: authTag.toString('hex')
        };
        await fs_1.default.promises.writeFile(this.licensePath, JSON.stringify(data));
    }
    // قراءة الترخيص المشفر
    async readLicense() {
        try {
            if (!fs_1.default.existsSync(this.licensePath)) {
                return null;
            }
            const data = JSON.parse(await fs_1.default.promises.readFile(this.licensePath, 'utf8'));
            const iv = Buffer.from(data.iv, 'hex');
            const authTag = Buffer.from(data.authTag, 'hex');
            const decipher = crypto_1.default.createDecipheriv(this.algorithm, Buffer.from(this.encryptionKey), iv);
            decipher.setAuthTag(authTag);
            let decrypted = decipher.update(data.content, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            return JSON.parse(decrypted);
        }
        catch (error) {
            return null;
        }
    }
    // الحصول على معرف فريد للجهاز
    getMachineKey() {
        const cpus = require('os').cpus();
        const networkInterfaces = require('os').networkInterfaces();
        const systemInfo = JSON.stringify({
            cpu: cpus[0].model,
            network: networkInterfaces,
            hostname: require('os').hostname()
        });
        return crypto_1.default.createHash('sha256').update(systemInfo).digest('hex');
    }
}
// إعداد قنوات IPC للتواصل مع واجهة المستخدم
function setupLicenseHandlers() {
    const storage = new LicenseStorage();
    electron_1.ipcMain.handle('saveLicense', async (_, license) => {
        await storage.saveLicense(license);
    });
    electron_1.ipcMain.handle('readLicense', async () => {
        return await storage.readLicense();
    });
}
