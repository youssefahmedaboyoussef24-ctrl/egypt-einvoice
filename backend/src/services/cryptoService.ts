import crypto from 'crypto';
import logger from '../config/logger';

/**
 * Service for managing cryptographic operations
 * خدمة لإدارة العمليات التشفيرية
 */
export class CryptoService {
  private static instance: CryptoService;
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32;
  private readonly ivLength = 16;
  private encryptionKey: Buffer;

  private constructor() {
    // توليد مفتاح تشفير عشوائي عند بدء التطبيق
    this.encryptionKey = crypto.randomBytes(this.keyLength);
  }

  public static getInstance(): CryptoService {
    if (!CryptoService.instance) {
      CryptoService.instance = new CryptoService();
    }
    return CryptoService.instance;
  }

  /**
   * تشفير البيانات الحساسة
   * @param data البيانات المراد تشفيرها
   */
  public encrypt(data: string): { encryptedData: string; iv: string; tag: string } {
    try {
      const iv = crypto.randomBytes(this.ivLength);
      const cipher = crypto.createCipheriv(this.algorithm, this.encryptionKey, iv);
      
      let encrypted = cipher.update(data, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      const tag = cipher.getAuthTag();

      return {
        encryptedData: encrypted,
        iv: iv.toString('hex'),
        tag: tag.toString('hex')
      };
    } catch (error) {
      logger.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * فك تشفير البيانات
   * @param encryptedData البيانات المشفرة
   * @param iv متجه التهيئة
   * @param tag علامة المصادقة
   */
  public decrypt(encryptedData: string, iv: string, tag: string): string {
    try {
      const decipher = crypto.createDecipheriv(
        this.algorithm,
        this.encryptionKey,
        Buffer.from(iv, 'hex')
      );
      
      decipher.setAuthTag(Buffer.from(tag, 'hex'));
      
      let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      logger.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  /**
   * توليد توقيع رقمي للبيانات
   * @param data البيانات المراد توقيعها
   */
  public sign(data: string): string {
    const hmac = crypto.createHmac('sha256', this.encryptionKey);
    hmac.update(data);
    return hmac.digest('hex');
  }

  /**
   * التحقق من صحة التوقيع الرقمي
   * @param data البيانات الأصلية
   * @param signature التوقيع المراد التحقق منه
   */
  public verifySignature(data: string, signature: string): boolean {
    const expectedSignature = this.sign(data);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  }
}