import { AdvancedCryptoService } from '../security/AdvancedCryptoService';
import logger from '../../config/logger';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';
import { randomBytes } from 'crypto';

const stat = promisify(fs.stat);
const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const unlink = promisify(fs.unlink);

interface StorageOptions {
  // مستوى التشفير: عالي للبيانات الحساسة، متوسط للبيانات العادية
  encryptionLevel: 'high' | 'medium';
  // تحديد مدة صلاحية البيانات (بالثواني)، undefined تعني لا نهائية
  expiresIn?: number;
  // هل يتم مسح البيانات بعد القراءة
  deleteAfterRead?: boolean;
  // هل يتم تأمين الملف على مستوى نظام التشغيل
  systemLevelLock?: boolean;
}

interface StorageMetadata {
  createdAt: number;
  expiresAt?: number;
  encryptionLevel: 'high' | 'medium';
  deleteAfterRead: boolean;
  checksum: string;
}

export class SecureLocalStorageService {
  private storageDir: string;
  private metadataDir: string;
  private tempDir: string;

  constructor(
    private cryptoService: AdvancedCryptoService,
  _logger: any,
    baseDir: string
  ) {
    this.storageDir = path.join(baseDir, 'secure-storage');
    this.metadataDir = path.join(this.storageDir, 'metadata');
    this.tempDir = path.join(this.storageDir, 'temp');
    this.initializeStorage();
  }

  private async initializeStorage(): Promise<void> {
    try {
      await this.ensureDirectoryExists(this.storageDir);
      await this.ensureDirectoryExists(this.metadataDir);
      await this.ensureDirectoryExists(this.tempDir);
      
      // تعيين أذونات محددة للمجلدات
      await this.setSecurePermissions(this.storageDir);
      await this.setSecurePermissions(this.metadataDir);
      await this.setSecurePermissions(this.tempDir);

      // تنظيف الملفات المؤقتة عند بدء التشغيل
      await this.cleanupTempFiles();
      
      // جدولة تنظيف دوري للملفات منتهية الصلاحية
      setInterval(() => this.cleanupExpiredFiles(), 3600000); // كل ساعة
    } catch (error) {
  logger.error('فشل في تهيئة التخزين الآمن', { error });
      throw new Error('فشل في تهيئة نظام التخزين الآمن');
    }
  }

  private async ensureDirectoryExists(dir: string): Promise<void> {
    try {
      await stat(dir);
    } catch {
      await mkdir(dir, { recursive: true, mode: 0o700 });
    }
  }

  private async setSecurePermissions(path: string): Promise<void> {
    // تعيين أذونات محددة حسب نظام التشغيل
    if (process.platform !== 'win32') {
      await promisify(fs.chmod)(path, 0o700);
    }
  }

  public async store(
    key: string,
    data: any,
    options: StorageOptions = {
      encryptionLevel: 'medium',
      deleteAfterRead: false,
      systemLevelLock: true
    }
  ): Promise<void> {
    const tempPath = path.join(this.tempDir, `${randomBytes(16).toString('hex')}.tmp`);
    const finalPath = this.getStoragePath(key);
    const metadataPath = this.getMetadataPath(key);

    try {
      // تحضير البيانات
      const serializedData = JSON.stringify(data);
      
      // إنشاء بيانات وصفية
      const metadata: StorageMetadata = {
        createdAt: Date.now(),
        expiresAt: options.expiresIn ? Date.now() + options.expiresIn * 1000 : undefined,
        encryptionLevel: options.encryptionLevel,
        deleteAfterRead: options.deleteAfterRead ?? false,
        checksum: await this.cryptoService.generateHash(serializedData)
      };

      // تشفير البيانات
      const { encrypted, iv, salt } = await this.encryptData(
        serializedData,
        options.encryptionLevel
      );

      // كتابة البيانات المشفرة إلى ملف مؤقت أولاً
      await writeFile(tempPath, JSON.stringify({ encrypted, iv, salt }));
      
      // تأمين الملف على مستوى نظام التشغيل إذا تم طلب ذلك
      if (options.systemLevelLock) {
        await this.setSecurePermissions(tempPath);
      }

      // نقل الملف إلى موقعه النهائي
      await fs.promises.rename(tempPath, finalPath);
      
      // حفظ البيانات الوصفية
      await writeFile(metadataPath, JSON.stringify(metadata));

  // logger.info('تم تخزين البيانات بشكل آمن', { key });
    } catch (error) {
      // تنظيف في حالة الفشل
  // await this.cleanup(tempPath);
  // logger.error('فشل في تخزين البيانات', { key, error });
      throw new Error('فشل في عملية التخزين الآمن');
    }
  }

  public async retrieve(key: string): Promise<any> {
    const storagePath = this.getStoragePath(key);
    const metadataPath = this.getMetadataPath(key);

    try {
      // التحقق من وجود الملف والبيانات الوصفية
      const [fileExists, metadataExists] = await Promise.all([
        stat(storagePath).catch(() => false),
        stat(metadataPath).catch(() => false)
      ]);

      if (!fileExists || !metadataExists) {
        throw new Error('البيانات غير موجودة');
      }

      // قراءة البيانات الوصفية
      const metadata: StorageMetadata = JSON.parse(
        await readFile(metadataPath, 'utf8')
      );

      // التحقق من صلاحية البيانات
      if (metadata.expiresAt && Date.now() > metadata.expiresAt) {
        await this.delete(key);
        throw new Error('البيانات منتهية الصلاحية');
      }

      // قراءة البيانات المشفرة
      const encryptedData = JSON.parse(await readFile(storagePath, 'utf8'));
      
      // فك تشفير البيانات
      const decrypted = await this.decryptData(
        encryptedData,
        metadata.encryptionLevel
      );

      // التحقق من سلامة البيانات
  // const checksum = await this.cryptoService.generateHash(decrypted);
      const computedChecksum = await this.cryptoService.generateHash(serializedData);
      if (computedChecksum !== metadata.checksum) {
        throw new Error('البيانات قد تكون معدلة');
      }

      // حذف البيانات بعد القراءة إذا تم تحديد ذلك
      if (metadata.deleteAfterRead) {
        await this.delete(key);
      }

      return JSON.parse(decrypted);
    } catch (error) {
  logger.error('فشل في استرجاع البيانات', { key, error });
      throw error;
    }
  }

  public async delete(key: string): Promise<void> {
    const storagePath = this.getStoragePath(key);
    const metadataPath = this.getMetadataPath(key);

    try {
      await Promise.all([
        unlink(storagePath).catch(() => {}),
        unlink(metadataPath).catch(() => {})
      ]);
  logger.info('تم حذف البيانات', { key });
    } catch (error) {
  logger.error('فشل في حذف البيانات', { key, error });
      throw new Error('فشل في عملية الحذف');
    }
  }

  private async encryptData(
    data: string,
    level: 'high' | 'medium'
  ): Promise<{ encrypted: string; iv: string; salt: string }> {
    const algorithm = level === 'high' ? 'aes-256-gcm' : 'aes-256-cbc';
    return this.cryptoService.encrypt(data, algorithm);
  }

  private async decryptData(
    data: { encrypted: string; iv: string; salt: string },
    level: 'high' | 'medium'
  ): Promise<string> {
    const algorithm = level === 'high' ? 'aes-256-gcm' : 'aes-256-cbc';
    return this.cryptoService.decrypt(data.encrypted, data.iv, data.salt, algorithm);
  }

  private getStoragePath(key: string): string {
    return path.join(this.storageDir, `${key}.enc`);
  }

  private getMetadataPath(key: string): string {
    return path.join(this.metadataDir, `${key}.meta`);
  }

  private async cleanupTempFiles(): Promise<void> {
    try {
      const files = await fs.promises.readdir(this.tempDir);
      await Promise.all(
        files.map(file => unlink(path.join(this.tempDir, file)))
      );
    } catch (error) {
  logger.error('فشل في تنظيف الملفات المؤقتة', { error });
    }
  }

  private async cleanupExpiredFiles(): Promise<void> {
    try {
      const files = await fs.promises.readdir(this.metadataDir);
      
      for (const file of files) {
        const metadataPath = path.join(this.metadataDir, file);
        try {
          const metadata: StorageMetadata = JSON.parse(
            await readFile(metadataPath, 'utf8')
          );

          if (metadata.expiresAt && Date.now() > metadata.expiresAt) {
            const key = path.basename(file, '.meta');
            await this.delete(key);
          }
        } catch (error) {
          logger.error('فشل في معالجة ملف البيانات الوصفية', {
            file,
            error
          });
        }
      }
    } catch (error) {
  logger.error('فشل في تنظيف الملفات منتهية الصلاحية', { error });
    }
  }

  // فحص حالة التخزين
  public async checkStorageHealth(): Promise<{
    status: 'healthy' | 'warning' | 'error';
    details: {
      totalFiles: number;
      expiredFiles: number;
      corruptedFiles: number;
      spaceUsed: number;
    };
  }> {
    try {
      const files = await fs.promises.readdir(this.metadataDir);
      let expiredFiles = 0;
      let corruptedFiles = 0;
      let spaceUsed = 0;

      for (const file of files) {
        const metadataPath = path.join(this.metadataDir, file);
        const key = path.basename(file, '.meta');
        const storagePath = this.getStoragePath(key);

        try {
          const metadata: StorageMetadata = JSON.parse(
            await readFile(metadataPath, 'utf8')
          );

          if (metadata.expiresAt && Date.now() > metadata.expiresAt) {
            expiredFiles++;
          }

          const stats = await stat(storagePath);
          spaceUsed += stats.size;

          // التحقق من سلامة الملف
          try {
            await this.retrieve(key);
          } catch {
            corruptedFiles++;
          }
        } catch {
          corruptedFiles++;
        }
      }

      const status =
        corruptedFiles > 0
          ? 'error'
          : expiredFiles > files.length / 4
          ? 'warning'
          : 'healthy';

      return {
        status,
        details: {
          totalFiles: files.length,
          expiredFiles,
          corruptedFiles,
          spaceUsed
        }
      };
    } catch (error) {
  logger.error('فشل في فحص حالة التخزين', { error });
      throw new Error('فشل في فحص حالة التخزين');
    }
  }
}