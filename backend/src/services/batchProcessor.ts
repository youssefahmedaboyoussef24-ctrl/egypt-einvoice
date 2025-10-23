import { Subject, from } from 'rxjs';
import { mergeMap, catchError } from 'rxjs/operators';
import { APIService } from './apiService';
import { ValidationService } from './validationService';
import logger from '../config/logger';
import DatabaseManager from '../config/dbManager';
import type { DocumentInterface } from '../types/index';

interface BatchProgress {
  total: number;
  processed: number;
  successful: number;
  failed: number;
  currentItem?: number;
  errors: Array<{ id: number; error: string }>;
}

interface BatchResult {
  successful: Array<{ id: number; submissionId: string }>;
  failed: Array<{ id: number; error: string }>;
  summary: {
    total: number;
    successful: number;
    failed: number;
    processingTime: number;
  };
}

/**
 * خدمة لمعالجة الفواتير المجمعة بكفاءة عالية
 */
export class BatchProcessor {
  private static instance: BatchProcessor;
  private readonly apiService: APIService;
  private readonly validationService: ValidationService;
  private readonly progressSubject: Subject<BatchProgress>;
  private readonly concurrentLimit = 5; // عدد العمليات المتزامنة

  private constructor() {
    this.apiService = APIService.getInstance();
    this.validationService = ValidationService.getInstance();
    this.progressSubject = new Subject<BatchProgress>();
  }

  public static getInstance(): BatchProcessor {
    if (!BatchProcessor.instance) {
      BatchProcessor.instance = new BatchProcessor();
    }
    return BatchProcessor.instance;
  }

  /**
   * معالجة مجموعة من الفواتير مع تتبع التقدم
   */
  public async processBatch(
    documents: DocumentInterface[],
    onProgress?: (progress: BatchProgress) => void
  ): Promise<BatchResult> {
    const startTime = Date.now();
    const total = documents.length;
    let processed = 0;
    let successful = 0;
    let failed = 0;
    const errors: Array<{ id: number; error: string }> = [];
    const successfulSubmissions: Array<{ id: number; submissionId: string }> = [];

    // إعداد حالة التقدم الأولية
    const progress: BatchProgress = {
      total,
      processed: 0,
      successful: 0,
      failed: 0,
      errors: []
    };

    // الاشتراك في تحديثات التقدم
    if (onProgress) {
      this.progressSubject.subscribe(onProgress);
    }

    try {
      // معالجة المستندات باستخدام rxjs للتحكم في التزامن
      await from(documents).pipe(
        mergeMap(async (doc: DocumentInterface) => {
          try {
            progress.currentItem = doc.id;
            this.emitProgress(progress);

            // التحقق من صحة المستند
            const validation = this.validationService.validate(doc, 'document');
            if (!validation.isValid) {
              throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
            }

            // إرسال المستند
            const result = await this.apiService.executeRequest('documents', 'submit', {}, {
              documents: [doc]
            });

            // تحديث قاعدة البيانات
            await this.updateDatabase(doc, result.submissionId);

            successful++;
            successfulSubmissions.push({
              id: doc.id,
              submissionId: result.submissionId
            });
          } catch (error: any) {
            failed++;
            errors.push({
              id: doc.id,
              error: error.message
            });
            logger.error('Failed to process document', {
              documentId: doc.id,
              error: error.message
            });
          } finally {
            processed++;
            progress.processed = processed;
            progress.successful = successful;
            progress.failed = failed;
            progress.errors = errors;
            this.emitProgress(progress);
          }
        }, this.concurrentLimit),
        catchError((error) => {
          logger.error('Batch processing error', { error });
          throw error;
        })
      ).toPromise();

      return {
        successful: successfulSubmissions,
        failed: errors,
        summary: {
          total,
          successful,
          failed,
          processingTime: Date.now() - startTime
        }
      };
    } finally {
      // تنظيف الموارد
      this.progressSubject.complete();
    }
  }

  /**
   * استئناف معالجة الفواتير من نقطة التوقف
   */
  public async resumeBatch(batchId: number): Promise<BatchResult> {
    const prisma = DatabaseManager.getInstance().getPrismaClient();
    // استرجاع حالة الدُفعة السابقة
    const batch = await prisma.invoiceBatch.findUnique({
      where: { id: batchId },
      include: { documents: true }
    });
    if (!batch || !batch.documents) {
      throw new Error('Batch or documents not found');
    }
    return this.processBatch(batch.documents);
  }

  /**
   * إرسال تحديث التقدم للمشتركين
   */
  private emitProgress(progress: BatchProgress) {
    this.progressSubject.next(progress);
  }

  /**
   * تحديث قاعدة البيانات بعد إرسال المستند
   */
  private async updateDatabase(document: DocumentInterface, submissionId: string) {
    const prisma = DatabaseManager.getInstance().getPrismaClient();
    await prisma.document.update({
      where: { id: document.id },
      data: { submissionId: submissionId, status: 'SUBMITTED' }
    });
  }
}