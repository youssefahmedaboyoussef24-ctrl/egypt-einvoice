import crypto from 'crypto';
import { License } from './types';

export class LicenseGenerator {
    private readonly secretKey: string;

    constructor(secretKey: string) {
        this.secretKey = secretKey;
    }

    public generateLicenseKey(licenseData: License): string {
        try {
            // تحويل بيانات الترخيص إلى سلسلة JSON
            const licenseString = JSON.stringify(licenseData);

            // تشفير البيانات
            const cipher = crypto.createCipher('aes-256-cbc', this.secretKey);
            let encrypted = cipher.update(licenseString, 'utf8', 'hex');
            encrypted += cipher.final('hex');

            return encrypted;
        } catch (error) {
            throw new Error('فشل في إنشاء مفتاح الترخيص');
        }
    }

    public createStandardLicense(
        companyName: string,
        taxId: string,
        durationInDays: number = 365,
        maxInvoices: number = -1 // -1 يعني غير محدود
    ): License {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + durationInDays);

        return {
            companyName,
            taxId,
            expiryDate: expiryDate.toISOString(),
            maxInvoices,
            key: '', // سيتم ملؤها لاحقاً
            features: {
                unlimitedInvoices: maxInvoices === -1,
                multipleUsers: true,
                dataExport: true,
                customReports: true,
                apiAccess: true
            }
        };
    }
}