import { EventEmitter } from 'events';
import { DatabaseService } from '../database/DatabaseService';
import logger from '../../config/logger';
import { APIServer } from '../api/APIServer';
import WebSocket from 'ws';

export interface SyncTarget {
  id: string;
  name: string;
  type: 'remote' | 'local';
  url: string;
  apiKey: string;
  enabled: boolean;
  syncInterval: number; // بالدقائق
  lastSync?: Date;
  status: 'idle' | 'syncing' | 'error';
  error?: string;
}

export class SystemSyncService extends EventEmitter {
  private targets: Map<string, SyncTarget>;
  private wsServer: WebSocket.Server;
  private syncIntervals: Map<string, NodeJS.Timeout>;
  private dbService: DatabaseService;
  // logger موحد
  // private apiServer: APIServer;

  constructor(
    dbService: DatabaseService,
    _logger: any,
    apiServer: APIServer,
    private wsServerPort: number = 8080
  ) {
    super();
    this.dbService = dbService;
    this.targets = new Map();
    this.syncIntervals = new Map();
    this.wsServer = new WebSocket.Server({ port: wsServerPort });
    (this as any).apiServer = apiServer;  // Type assertion to fix property does not exist
    this.setupWebSocket();
  }

  private setupWebSocket() {
    this.wsServer = new WebSocket.Server({ port: 8080 });

    this.wsServer.on('connection', (ws: WebSocket) => {
      ws.on('message', async (message: string) => {
        try {
          const data = JSON.parse(message.toString());
          switch (data.type) {
            case 'sync_request':
              await this.handleSyncRequest(data.targetId, ws);
              break;
            case 'sync_response':
              await this.handleSyncResponse(data.targetId, data.data);
              break;
            case 'status_update':
              this.handleStatusUpdate(data.targetId, data.status);
              break;
          }
        } catch (error) {
          logger.error('خطأ في معالجة رسالة WebSocket', { error });
        }
      });
    });
  }

  public async addSyncTarget(target: SyncTarget): Promise<void> {
    this.targets.set(target.id, target);
    
    if (target.enabled) {
      await this.startSync(target.id);
    }

    this.emit('target_added', target);
  logger.info('تمت إضافة هدف المزامنة', { targetId: target.id });
  }

  public async removeSyncTarget(targetId: string): Promise<void> {
    const target = this.targets.get(targetId);
    if (target) {
      await this.stopSync(targetId);
      this.targets.delete(targetId);
      this.emit('target_removed', target);
  logger.info('تمت إزالة هدف المزامنة', { targetId });
    }
  }

  public async startSync(targetId: string): Promise<void> {
    const target = this.targets.get(targetId);
    if (!target) return;

    // إيقاف المزامنة القائمة إن وجدت
    await this.stopSync(targetId);

    // بدء مزامنة دورية
    const interval = setInterval(
      () => this.syncWithTarget(targetId),
      target.syncInterval * 60 * 1000
    );
    
    this.syncIntervals.set(targetId, interval);
    
    // مزامنة فورية
    await this.syncWithTarget(targetId);
  }

  public async stopSync(targetId: string): Promise<void> {
    const interval = this.syncIntervals.get(targetId);
    if (interval) {
      clearInterval(interval);
      this.syncIntervals.delete(targetId);
    }
  }

  private async syncWithTarget(targetId: string): Promise<void> {
    const target = this.targets.get(targetId);
    if (!target) return;

    try {
      target.status = 'syncing';
      this.emit('sync_started', target);

      // جلب البيانات المحلية التي تحتاج للمزامنة
      const localChanges = await this.dbService.getUnsynced();

      // إرسال البيانات للنظام الآخر
      if (target.type === 'remote') {
        await this.syncWithRemoteSystem(target, localChanges);
      } else {
        await this.syncWithLocalSystem(target, localChanges);
      }

      target.lastSync = new Date();
      target.status = 'idle';
      target.error = undefined;
      this.emit('sync_completed', target);

  logger.info('تمت المزامنة بنجاح', { targetId });
    } catch (error: unknown) {
      target.status = 'error';
      target.error = error instanceof Error ? error.message : String(error);
      this.emit('sync_error', { target, error });
      logger.error('فشل في المزامنة', { 
        targetId: target.id, 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  }

  private async syncWithRemoteSystem(target: SyncTarget, changes: any[]): Promise<void> {
    const ws = new WebSocket(target.url);
    
    return new Promise((resolve, reject) => {
      ws.on('open', () => {
        ws.send(JSON.stringify({
          type: 'sync_request',
          data: changes,
          targetId: target.id,
        }));
      });

      ws.on('message', (data: string) => {
        const response = JSON.parse(data);
        if (response.type === 'sync_complete') {
          ws.close();
          resolve();
        }
      });

      ws.on('error', (error) => {
        reject(error);
      });
    });
  }

  private async syncWithLocalSystem(target: SyncTarget, changes: any[]): Promise<void> {
    try {
      // تطبيق التغييرات المحلية
      await this.dbService.applyLocalChanges(changes);
      
      // تحديث حالة المزامنة
      target.lastSync = new Date();
      target.status = 'idle';
      target.error = undefined;
      
      this.emit('sync_completed', target);
      logger.info('تمت المزامنة المحلية بنجاح', { targetId: target.id });
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      logger.error('فشل في المزامنة المحلية', {
        targetId: target.id,
        error: errorMsg
      });
      throw error; // إعادة رمي الخطأ ليتم معالجته في المستوى الأعلى
    }
  }

  private async handleSyncRequest(targetId: string, ws: WebSocket): Promise<void> {
    const target = this.targets.get(targetId);
    if (!target) return;

    try {
      const localChanges = await this.dbService.getUnsynced();
      ws.send(JSON.stringify({
        type: 'sync_response',
        targetId,
        data: localChanges
      }));
    } catch (error: unknown) {
      logger.error('خطأ في معالجة طلب المزامنة', {
        error: error instanceof Error ? error.message : String(error),
        targetId
      });
      ws.send(JSON.stringify({
        type: 'sync_error',
        targetId,
        error: error instanceof Error ? error.message : 'خطأ غير معروف'
      }));
    }
  }

  private async handleSyncResponse(targetId: string, data: any): Promise<void> {
    const target = this.targets.get(targetId);
    if (!target) return;

    try {
      await this.dbService.applyRemoteChanges(data);
      target.lastSync = new Date();
      target.status = 'idle';
      target.error = undefined;
      this.emit('sync_completed', target);
    } catch (error: unknown) {
      target.status = 'error';
      target.error = error instanceof Error ? error.message : String(error);
      this.emit('sync_error', { target, error });
    }
  }

  private handleStatusUpdate(targetId: string, status: string): void {
    const target = this.targets.get(targetId);
    if (target) {
      target.status = status as any;
      this.emit('status_updated', target);
    }
  }

  public getSyncStatus(targetId: string): SyncTarget | undefined {
    return this.targets.get(targetId);
  }

  public async pauseAllSync(): Promise<void> {
    for (const targetId of this.targets.keys()) {
      await this.stopSync(targetId);
    }
  }

  public async resumeAllSync(): Promise<void> {
    for (const [targetId, target] of this.targets.entries()) {
      if (target.enabled) {
        await this.startSync(targetId);
      }
    }
  }
}