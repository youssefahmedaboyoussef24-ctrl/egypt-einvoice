import { EventEmitter } from 'events';
import * as fs from 'fs';
import * as path from 'path';
import cron from 'node-cron';
import { createGzip } from 'zlib';
import logger from '../../config/logger';
import { DatabaseService } from '../database/DatabaseService';
import { AdvancedCryptoService } from '../security/AdvancedCryptoService';

export interface BackupConfig {
  enabled: boolean;
  schedule: string; // تنسيق cron
  location: string;
  maxBackups: number;
  compression: boolean;
  encryption: boolean;
  retentionDays: number;
}

export interface BackupMetadata {
  id: string;
  timestamp: Date;
  size: number;
  encrypted: boolean;
  compressed: boolean;
  version: string;
  checksum: string;
}


export class AutoBackupService extends EventEmitter {
  private config: BackupConfig;
  private dbService: DatabaseService;
  private cryptoService: AdvancedCryptoService;
  private cronJob?: cron.ScheduledTask;

  constructor(
    config: BackupConfig,
    dbService: DatabaseService,
    cryptoService: AdvancedCryptoService
  ) {
    super();
    this.config = config;
    this.dbService = dbService;
    this.cryptoService = cryptoService;
  }

  public async initialize(): Promise<void> {
    if (this.config.enabled) {
      await this.setupBackupDirectory();
      this.scheduleBackups();
    }
  }

  private async setupBackupDirectory(): Promise<void> {
    try {
      if (!fs.existsSync(this.config.location)) {
        fs.mkdirSync(this.config.location, { recursive: true });
      }
  logger.info('تم إعداد مجلد النسخ الاحتياطي', {
        location: this.config.location,
      });
    } catch (error) {
  logger.error('فشل في إعداد مجلد النسخ الاحتياطي', { error });
      throw error;
    }
  }

  private scheduleBackups(): void {
    if (this.cronJob) {
      this.cronJob.stop();
    }

    this.cronJob = cron.schedule(this.config.schedule, async () => {
      try {
        await this.createBackup();
        await this.cleanupOldBackups();
      } catch (error) {
  logger.error('فشل في عملية النسخ الاحتياطي المجدولة', { error });
        this.emit('backup_failed', error);
      }
    });

  logger.info('تم جدولة النسخ الاحتياطي التلقائي', {
      schedule: this.config.schedule,
    });
  }

  public async createBackup(manual: boolean = false): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupId = `backup-${timestamp}`;
    const backupPath = path.join(this.config.location, backupId);

    try {
      // جمع البيانات للنسخ الاحتياطي
      const data = await this.dbService.exportAllData();
      
      // إنشاء الملف
      let content = JSON.stringify(data, null, 2);
      
      // التشفير إذا كان مفعلاً
      if (this.config.encryption) {
        const encrypted = await this.cryptoService.encrypt(content, 'backup');
        content = JSON.stringify(encrypted);
      }

      // الضغط إذا كان مفعلاً
      if (this.config.compression) {
        await this.compressAndSave(`${backupPath}.json`, content);
      } else {
        await fs.promises.writeFile(`${backupPath}.json`, content);
      }

      // حفظ البيانات الوصفية
      const metadata: BackupMetadata = {
        id: backupId,
        timestamp: new Date(),
        size: Buffer.from(content).length,
        encrypted: this.config.encryption,
        compressed: this.config.compression,
        version: '1.0',
  checksum: await this.calculateChecksum(),
      };

      await fs.promises.writeFile(
        `${backupPath}.meta.json`,
        JSON.stringify(metadata, null, 2)
      );

  logger.info('تم إنشاء نسخة احتياطية بنجاح', {
        backupId,
        manual,
        metadata,
      });

      this.emit('backup_created', { backupId, metadata });
      return backupId;
    } catch (error) {
  logger.error('فشل في إنشاء نسخة احتياطية', { error, backupId });
      throw error;
    }
  }

  private async compressAndSave(filePath: string, content: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const gzip = createGzip();
      const writeStream = fs.createWriteStream(`${filePath}.gz`);
      
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
      
      gzip.pipe(writeStream);
      gzip.write(content);
      gzip.end();
    });
  }

  private async calculateChecksum(): Promise<string> {
    // تنفيذ حساب checksum للمحتوى
    return 'checksum-placeholder';
  }

  public async listBackups(): Promise<BackupMetadata[]> {
    try {
      const files = await fs.promises.readdir(this.config.location);
      const metaFiles = files.filter(f => f.endsWith('.meta.json'));
      
      const backups: BackupMetadata[] = [];
      for (const metaFile of metaFiles) {
        const content = await fs.promises.readFile(
          path.join(this.config.location, metaFile),
          'utf-8'
        );
        backups.push(JSON.parse(content));
      }

      return backups.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    } catch (error) {
  logger.error('فشل في قراءة قائمة النسخ الاحتياطية', { error });
      throw error;
    }
  }

  private async cleanupOldBackups(): Promise<void> {
    try {
      const backups = await this.listBackups();
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays);

      for (const backup of backups) {
        if (new Date(backup.timestamp) < cutoffDate) {
          await this.deleteBackup(backup.id);
        }
      }

      // التأكد من عدم تجاوز الحد الأقصى للنسخ
      if (backups.length > this.config.maxBackups) {
        const toDelete = backups.slice(this.config.maxBackups);
        for (const backup of toDelete) {
          await this.deleteBackup(backup.id);
        }
      }
    } catch (error) {
  logger.error('فشل في تنظيف النسخ الاحتياطية القديمة', { error });
    }
  }

  private async deleteBackup(backupId: string): Promise<void> {
    try {
      const basePath = path.join(this.config.location, backupId);
      const files = [
        `${basePath}.json`,
        `${basePath}.json.gz`,
        `${basePath}.meta.json`,
      ];

      for (const file of files) {
        if (fs.existsSync(file)) {
          await fs.promises.unlink(file);
        }
      }

  logger.info('تم حذف النسخة الاحتياطية', { backupId });
      this.emit('backup_deleted', backupId);
    } catch (error) {
  logger.error('فشل في حذف النسخة الاحتياطية', { error, backupId });
      throw error;
    }
  }

  public updateConfig(newConfig: Partial<BackupConfig>): void {
    this.config = { ...this.config, ...newConfig };
    if (this.config.enabled) {
      this.scheduleBackups();
    } else if (this.cronJob) {
      this.cronJob.stop();
    }
  }

  public async stop(): Promise<void> {
    if (this.cronJob) {
      this.cronJob.stop();
    }
  }
}