import { CronJob } from 'cron';
import { APIService } from './apiService';
import DatabaseManager from '../config/dbManager';
import logger from '../config/logger';
import { Subject } from 'rxjs';

export interface SyncProgress {
  status: 'running' | 'completed' | 'error';
  currentOperation: string;
  totalItems: number;
  processedItems: number;
  lastSyncTime?: Date;
  error?: string;
}

/**
 * خدمة لإدارة المزامنة التلقائية مع ETA
 */
export class SyncService {
  private static instance: SyncService;
  private syncJob?: CronJob;
  private isRunning = false;
  private readonly apiService: APIService;
  private readonly progressSubject: Subject<SyncProgress>;
  private defaultSchedule = '0 */2 * * *'; // كل ساعتين افتراضياً

  private constructor() {
    this.apiService = APIService.getInstance();
    this.progressSubject = new Subject<SyncProgress>();
  }

  public static getInstance(): SyncService {
    if (!SyncService.instance) {
      SyncService.instance = new SyncService();
    }
    return SyncService.instance;
  }

  /**
   * بدء جدولة المزامنة التلقائية
   */
  public startScheduledSync(cronExpression: string = this.defaultSchedule): void {
    if (this.syncJob) {
      this.syncJob.stop();
    }

    this.syncJob = new CronJob(cronExpression, async () => {
      try {
        await this.performSync();
      } catch (error) {
        logger.error('Scheduled sync failed', { error });
      }
    });

    this.syncJob.start();
    logger.info('Sync scheduler started', { schedule: cronExpression });
  }

  /**
   * إيقاف جدولة المزامنة
   */
  public stopScheduledSync(): void {
    if (this.syncJob) {
      this.syncJob.stop();
      this.syncJob = undefined;
      logger.info('Sync scheduler stopped');
    }
  }

  /**
   * تنفيذ عملية المزامنة
   */
  public async performSync(onProgress?: (progress: SyncProgress) => void): Promise<void> {
    if (this.isRunning) {
      throw new Error('Sync is already running');
    }

    this.isRunning = true;
    const startTime = new Date();
    let progress: SyncProgress = {
      status: 'running',
      currentOperation: 'Starting sync...',
      totalItems: 0,
      processedItems: 0
    };

    try {
      // الاشتراك في تحديثات التقدم
      if (onProgress) {
        this.progressSubject.subscribe(onProgress);
      }

      // المزامنة على مراحل
      await this.syncDocuments(progress);
      await this.syncStatuses(progress);
      await this.syncResponses(progress);

      // تحديث وقت آخر مزامنة
      const prisma = DatabaseManager.getInstance().getPrismaClient();
      await prisma.settings.updateMany({
        data: {
          lastSync: startTime
        }
      });

      progress = {
        ...progress,
        status: 'completed',
        lastSyncTime: startTime
      };
      this.progressSubject.next(progress);
      
      logger.info('Sync completed successfully', {
        duration: Date.now() - startTime.getTime(),
        itemsProcessed: progress.processedItems
      });
    } catch (error: any) {
      progress = {
        ...progress,
        status: 'error',
        error: error.message
      };
      this.progressSubject.next(progress);
      
      logger.error('Sync failed', { error });
      throw error;
    } finally {
      this.isRunning = false;
      this.progressSubject.complete();
    }
  }

  /**
   * مزامنة المستندات
   */
  private async syncDocuments(progress: SyncProgress): Promise<void> {
    progress.currentOperation = 'Syncing documents';
    this.progressSubject.next(progress);

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    const settings = await prisma.settings.findFirst();
    
    if (!settings?.lastSync) {
      return; // لا توجد مزامنة سابقة
    }

    // جلب المستندات الجديدة من ETA
    const response = await this.apiService.executeRequest('documents', 'search', {
      dateFrom: settings.lastSync.toISOString()
    });

    progress.totalItems += response.totalDocuments || 0;
    
    for (const doc of response.documents) {
      // تحديث أو إضافة المستند في قاعدة البيانات
      // Validate and prepare the data
      const createData = {
        uuid: doc.uuid,
        filename: doc.filename || 'document.json',
        path: `/documents/${doc.uuid}`,
        type: 'json',
        size: doc.content ? Buffer.from(doc.content).length : 0,
        status: doc.status,
        submissionUUID: doc.submissionUUID || null,
        issuerId: doc.issuerId || null,
        content: doc.content || null,
        companyId: doc.companyId,
        items: doc.items ? JSON.stringify(doc.items) : null,
        dateTimeIssued: doc.dateTimeIssued ? new Date(doc.dateTimeIssued) : null,
        dateTimeReceived: doc.dateTimeReceived ? new Date(doc.dateTimeReceived) : null
      };

      await prisma.document.upsert({
        where: { uuid: doc.uuid },
        create: createData,
        update: {
          status: doc.status,
          content: doc.content || null,
          items: doc.items ? JSON.stringify(doc.items) : null,
          dateTimeReceived: doc.dateTimeReceived ? new Date(doc.dateTimeReceived) : null
        }
      });

      progress.processedItems++;
      this.progressSubject.next(progress);
    }
  }

  /**
   * مزامنة حالات المستندات
   */
  private async syncStatuses(progress: SyncProgress): Promise<void> {
    progress.currentOperation = 'Syncing document statuses';
    this.progressSubject.next(progress);

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    
    // جلب المستندات التي تحتاج تحديث الحالة
    const pendingDocuments = await prisma.document.findMany({
      where: {
        status: {
          in: ['SUBMITTED', 'PENDING']
        }
      }
    });

    progress.totalItems += pendingDocuments.length;

    for (const doc of pendingDocuments) {
      try {
        const status = await this.apiService.executeRequest('status', 'document', {
          documentUUID: doc.uuid
        });

        await prisma.document.update({
          where: { uuid: doc.uuid },
          data: {
            status: status.status,
            lastStatusUpdate: new Date()
          }
        });

        progress.processedItems++;
        this.progressSubject.next(progress);
      } catch (error) {
        logger.warn('Failed to sync document status', {
          documentUUID: doc.uuid,
          error
        });
      }
    }
  }

  /**
   * مزامنة الردود والملاحظات
   */
  private async syncResponses(progress: SyncProgress): Promise<void> {
    progress.currentOperation = 'Syncing responses';
    this.progressSubject.next(progress);

    const prisma = DatabaseManager.getInstance().getPrismaClient();
    
    // جلب المستندات التي لديها ردود جديدة
    const documents = await prisma.document.findMany({
      where: {
        status: {
          in: ['REJECTED', 'INVALID']
        },
        lastResponseSync: {
          lt: new Date(Date.now() - 24 * 60 * 60 * 1000) // آخر 24 ساعة
        }
      }
    });

    progress.totalItems += documents.length;

    for (const doc of documents) {
      try {
        const responses = await this.apiService.executeRequest('documents', 'responses', {
          documentUUID: doc.uuid
        });

        await prisma.documentResponse.createMany({
          data: responses.map((response: any) => ({
            documentUUID: doc.uuid,
            responseType: response.type,
            message: response.message,
            code: response.code,
            timestamp: response.timestamp
          }))
          // Remove invalid option 'skipDuplicates'.
        });

        await prisma.document.update({
          where: { uuid: doc.uuid },
          data: {
            lastResponseSync: new Date()
          }
        });

        progress.processedItems++;
        this.progressSubject.next(progress);
      } catch (error) {
        logger.warn('Failed to sync document responses', {
          documentUUID: doc.uuid,
          error
        });
      }
    }
  }
}