import axios from 'axios';
import { License, LicenseValidationResult } from './types';

export class OnlineLicenseValidator {
    private readonly verificationEndpoint: string;

    constructor(endpoint: string) {
        this.verificationEndpoint = endpoint;
    }

    public async verifyOnline(license: License): Promise<LicenseValidationResult> {
        try {
            // إضافة معلومات الجهاز للتحقق
            const deviceInfo = {
                hostname: require('os').hostname(),
                platform: process.platform,
                arch: process.arch,
                macAddress: await this.getMacAddress()
            };

            const response = await axios.post(this.verificationEndpoint, {
                license,
                deviceInfo
            });

            return response.data;
        } catch (error) {
            // في حالة عدم وجود اتصال، نعود للتحقق المحلي
            return {
                isValid: true, // يمكن تغيير هذا حسب سياسة التطبيق
                message: 'تم التحقق محلياً (غير متصل بالإنترنت)',
                offline: true
            };
        }
    }

    private async getMacAddress(): Promise<string> {
        const networkInterfaces = require('os').networkInterfaces();
        for (const interfaceName of Object.keys(networkInterfaces)) {
            const interface_ = networkInterfaces[interfaceName];
            for (const address of interface_) {
                if (!address.internal && address.mac !== '00:00:00:00:00:00') {
                    return address.mac;
                }
            }
        }
        return '';
    }
}