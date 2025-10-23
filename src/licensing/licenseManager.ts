import { License, LicenseValidationResult } from './types';
import crypto from 'crypto';

class LicenseManager {
    private readonly secretKey: string;
    private currentLicense: License | null = null;

    constructor() {
        // يجب تغيير هذا المفتاح في الإنتاج وتخزينه بشكل آمن
        this.secretKey = process.env.LICENSE_SECRET_KEY || 'your-secret-key';
    }

    public async validateLicense(licenseKey: string): Promise<LicenseValidationResult> {
        try {
            const decodedLicense = this.decodeLicenseKey(licenseKey);
            if (!decodedLicense) {
                return { isValid: false, message: 'مفتاح الترخيص غير صالح' };
            }

            // التحقق من صلاحية التاريخ
            const expiryDate = new Date(decodedLicense.expiryDate);
            if (expiryDate < new Date()) {
                return { 
                    isValid: false, 
                    message: 'انتهت صلاحية الترخيص',
                    details: {
                        daysRemaining: 0
                    }
                };
            }

            // حفظ الترخيص الحالي
            this.currentLicense = decodedLicense;

            const daysRemaining = Math.ceil((expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

            return {
                isValid: true,
                message: 'الترخيص صالح',
                details: {
                    daysRemaining,
                    invoicesRemaining: decodedLicense.features.unlimitedInvoices ? -1 : decodedLicense.maxInvoices
                }
            };
        } catch (error) {
            return { isValid: false, message: 'حدث خطأ أثناء التحقق من الترخيص' };
        }
    }

    public getCurrentLicense(): License | null {
        return this.currentLicense;
    }

    public canCreateInvoice(): boolean {
        if (!this.currentLicense) return false;
        if (this.currentLicense.features.unlimitedInvoices) return true;
        return this.currentLicense.maxInvoices > 0;
    }

    public decrementInvoiceCount(): void {
        if (this.currentLicense && !this.currentLicense.features.unlimitedInvoices) {
            this.currentLicense.maxInvoices--;
        }
    }

    private decodeLicenseKey(licenseKey: string): License | null {
        try {
            // فك تشفير المفتاح
            const decipher = crypto.createDecipher('aes-256-cbc', this.secretKey);
            let decrypted = decipher.update(licenseKey, 'hex', 'utf8');
            decrypted += decipher.final('utf8');

            return JSON.parse(decrypted);
        } catch (error) {
            return null;
        }
    }
}

export const licenseManager = new LicenseManager();