"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CryptoService = void 0;
var crypto_1 = require("crypto");
var logger_1 = require("../config/logger");
/**
 * Service for managing cryptographic operations
 * خدمة لإدارة العمليات التشفيرية
 */
var CryptoService = /** @class */ (function () {
    function CryptoService() {
        this.algorithm = 'aes-256-gcm';
        this.keyLength = 32;
        this.ivLength = 16;
        // توليد مفتاح تشفير عشوائي عند بدء التطبيق
        this.encryptionKey = crypto_1.default.randomBytes(this.keyLength);
    }
    CryptoService.getInstance = function () {
        if (!CryptoService.instance) {
            CryptoService.instance = new CryptoService();
        }
        return CryptoService.instance;
    };
    /**
     * تشفير البيانات الحساسة
     * @param data البيانات المراد تشفيرها
     */
    CryptoService.prototype.encrypt = function (data) {
        try {
            var iv = crypto_1.default.randomBytes(this.ivLength);
            var cipher = crypto_1.default.createCipheriv(this.algorithm, this.encryptionKey, iv);
            var encrypted = cipher.update(data, 'utf8', 'hex');
            encrypted += cipher.final('hex');
            var tag = cipher.getAuthTag();
            return {
                encryptedData: encrypted,
                iv: iv.toString('hex'),
                tag: tag.toString('hex')
            };
        }
        catch (error) {
            logger_1.default.error('Encryption failed:', error);
            throw new Error('Failed to encrypt data');
        }
    };
    /**
     * فك تشفير البيانات
     * @param encryptedData البيانات المشفرة
     * @param iv متجه التهيئة
     * @param tag علامة المصادقة
     */
    CryptoService.prototype.decrypt = function (encryptedData, iv, tag) {
        try {
            var decipher = crypto_1.default.createDecipheriv(this.algorithm, this.encryptionKey, Buffer.from(iv, 'hex'));
            decipher.setAuthTag(Buffer.from(tag, 'hex'));
            var decrypted = decipher.update(encryptedData, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted;
        }
        catch (error) {
            logger_1.default.error('Decryption failed:', error);
            throw new Error('Failed to decrypt data');
        }
    };
    /**
     * توليد توقيع رقمي للبيانات
     * @param data البيانات المراد توقيعها
     */
    CryptoService.prototype.sign = function (data) {
        var hmac = crypto_1.default.createHmac('sha256', this.encryptionKey);
        hmac.update(data);
        return hmac.digest('hex');
    };
    /**
     * التحقق من صحة التوقيع الرقمي
     * @param data البيانات الأصلية
     * @param signature التوقيع المراد التحقق منه
     */
    CryptoService.prototype.verifySignature = function (data, signature) {
        var expectedSignature = this.sign(data);
        return crypto_1.default.timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSignature, 'hex'));
    };
    return CryptoService;
}());
exports.CryptoService = CryptoService;
