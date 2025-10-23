import { ipcMain } from 'electron';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { License, LicenseValidationResult } from '../types';
import { app } from 'electron';

class LicenseStorage {
    private readonly encryptionKey: string;
    private readonly licensePath: string;
    private readonly algorithm = 'aes-256-gcm';

    constructor() {
        // استخدام معرف فريد للجهاز لتشفير البيانات
        this.encryptionKey = this.getMachineKey();
        this.licensePath = path.join(app.getPath('userData'), 'license.dat');
    }

    // حفظ الترخيص بشكل مشفر
    public async saveLicense(license: License): Promise<void> {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(this.algorithm, Buffer.from(this.encryptionKey), iv);
        
        let encrypted = cipher.update(JSON.stringify(license), 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag();

        const data = {
            iv: iv.toString('hex'),
            content: encrypted,
            authTag: authTag.toString('hex')
        };

        await fs.promises.writeFile(this.licensePath, JSON.stringify(data));
    }

    // قراءة الترخيص المشفر
    public async readLicense(): Promise<License | null> {
        try {
            if (!fs.existsSync(this.licensePath)) {
                return null;
            }

            const data = JSON.parse(await fs.promises.readFile(this.licensePath, 'utf8'));
            const iv = Buffer.from(data.iv, 'hex');
            const authTag = Buffer.from(data.authTag, 'hex');
            
            const decipher = crypto.createDecipheriv(this.algorithm, Buffer.from(this.encryptionKey), iv);
            decipher.setAuthTag(authTag);
            
            let decrypted = decipher.update(data.content, 'hex', 'utf8');
            decrypted += decipher.final('utf8');

            return JSON.parse(decrypted);
        } catch (error) {
            return null;
        }
    }

    // الحصول على معرف فريد للجهاز
    private getMachineKey(): string {
        const cpus = require('os').cpus();
        const networkInterfaces = require('os').networkInterfaces();
        const systemInfo = JSON.stringify({
            cpu: cpus[0].model,
            network: networkInterfaces,
            hostname: require('os').hostname()
        });
        
        return crypto.createHash('sha256').update(systemInfo).digest('hex');
    }
}

// إعداد قنوات IPC للتواصل مع واجهة المستخدم
export function setupLicenseHandlers() {
    const storage = new LicenseStorage();

    ipcMain.handle('saveLicense', async (_, license: License) => {
        await storage.saveLicense(license);
    });

    ipcMain.handle('readLicense', async () => {
        return await storage.readLicense();
    });
}