import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';

// import logger from '../config/logger';
import { SecureLocalStorageService } from '../storage/SecureLocalStorageService';
// import { ActivityTrackingService, ActivityType } from '../activity/ActivityTrackingService';

export interface TwoFactorConfig {
  userId: string;
  secret: string;
  enabled: boolean;
  backupCodes: string[];
  lastVerified?: Date;
  recoveryEmail?: string;
}

export interface TwoFactorSetupResult {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export class TwoFactorAuthService {
  private readonly APP_NAME = 'نظام الفواتير الإلكترونية';
  private readonly BACKUP_CODES_COUNT = 10;
  private readonly BACKUP_CODE_LENGTH = 10;

  constructor(
  // private db: DatabaseService,
    private storage: SecureLocalStorageService,
  _logger: any,
  // private activityTracker: ActivityTrackingService
  ) {}

  // إعداد المصادقة الثنائية لمستخدم
  public async setupTwoFactor(userId: string): Promise<TwoFactorSetupResult> {
    try {
      // إنشاء سر جديد
      const secret = authenticator.generateSecret();
      
      // إنشاء رموز النسخ الاحتياطي
      const backupCodes = await this.generateBackupCodes();

      // تخزين التكوين
      const config: TwoFactorConfig = {
        userId,
        secret,
        enabled: false, // سيتم تفعيله بعد التحقق
        backupCodes
      };

      await this.saveConfig(config);

      // إنشاء رمز QR
      const otpauth = authenticator.keyuri(
        userId,
        this.APP_NAME,
        secret
      );
      const qrCode = await QRCode.toDataURL(otpauth);



      return {
        secret,
        qrCode,
        backupCodes
      };
    } catch (error) {

      throw new Error('فشل في إعداد المصادقة الثنائية');
    }
  }

  // التحقق من رمز المصادقة الثنائية
  public async verifyToken(
    userId: string,
    token: string
  ): Promise<boolean> {
    try {
      const config = await this.getConfig(userId);
      if (!config) {
        throw new Error('لم يتم إعداد المصادقة الثنائية');
      }

      let isValid = false;

      // التحقق من رمز المصادقة
      if (token.length === 6) {
        isValid = authenticator.verify({
          token,
          secret: config.secret
        });
      }
      // التحقق من رموز النسخ الاحتياطي
      else if (token.length === this.BACKUP_CODE_LENGTH) {
        const index = config.backupCodes.indexOf(token);
        if (index !== -1) {
          // حذف رمز النسخ الاحتياطي بعد استخدامه
          config.backupCodes.splice(index, 1);
          await this.saveConfig(config);
          isValid = true;
        }
      }

      // تحديث وقت آخر تحقق
      if (isValid) {
        config.lastVerified = new Date();
        await this.saveConfig(config);
      }



      return isValid;
    } catch (error) {

      
      throw error;
    }
  }

  // تفعيل المصادقة الثنائية
  public async enableTwoFactor(
    userId: string,
    token: string
  ): Promise<boolean> {
    try {
      const config = await this.getConfig(userId);
      if (!config) {
        throw new Error('لم يتم إعداد المصادقة الثنائية');
      }

      const isValid = authenticator.verify({
        token,
        secret: config.secret
      });

      if (isValid) {
        config.enabled = true;
        config.lastVerified = new Date();
        await this.saveConfig(config);



      }

      return isValid;
    } catch (error) {

      
      throw error;
    }
  }

  // إلغاء تفعيل المصادقة الثنائية
  public async disableTwoFactor(
    userId: string,
    token: string
  ): Promise<boolean> {
    try {
      const config = await this.getConfig(userId);
      if (!config || !config.enabled) {
        throw new Error('المصادقة الثنائية غير مفعلة');
      }

      const isValid = await this.verifyToken(userId, token);

      if (isValid) {
        config.enabled = false;
        await this.saveConfig(config);



      }

      return isValid;
    } catch (error) {


      throw error;
    }
  }

  // إعادة إنشاء رموز النسخ الاحتياطي
  public async regenerateBackupCodes(
    userId: string,
    token: string
  ): Promise<string[]> {
    try {
      const config = await this.getConfig(userId);
      if (!config || !config.enabled) {
        throw new Error('المصادقة الثنائية غير مفعلة');
      }

      const isValid = await this.verifyToken(userId, token);

      if (isValid) {
        const newBackupCodes = await this.generateBackupCodes();
        config.backupCodes = newBackupCodes;
        await this.saveConfig(config);




        return newBackupCodes;
      }

      throw new Error('رمز التحقق غير صحيح');
    } catch (error) {


      throw error;
    }
  }

  // التحقق من حالة المصادقة الثنائية
  public async getTwoFactorStatus(userId: string): Promise<{
    enabled: boolean;
    backupCodesRemaining: number;
    lastVerified?: Date;
  }> {
    try {
      const config = await this.getConfig(userId);
      if (!config) {
        return {
          enabled: false,
          backupCodesRemaining: 0
        };
      }

      return {
        enabled: config.enabled,
        backupCodesRemaining: config.backupCodes.length,
        lastVerified: config.lastVerified
      };
    } catch (error) {


      throw error;
    }
  }

  private async generateBackupCodes(): Promise<string[]> {
    const codes: string[] = [];
    for (let i = 0; i < this.BACKUP_CODES_COUNT; i++) {
      const code = authenticator.generateSecret(this.BACKUP_CODE_LENGTH);
      codes.push(code.substring(0, this.BACKUP_CODE_LENGTH));
    }
    return codes;
  }

  private async saveConfig(config: TwoFactorConfig): Promise<void> {
    await this.storage.store(`2fa_${config.userId}`, config, {
      encryptionLevel: 'high'
    });
  }

  private async getConfig(userId: string): Promise<TwoFactorConfig | null> {
    try {
      return await this.storage.retrieve(`2fa_${userId}`);
    } catch {
      return null;
    }
  }
}