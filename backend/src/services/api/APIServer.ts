import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { APIConfig } from '../../types/integration';
import { authenticateRequest } from '../security/AuthMiddleware';
import logger from '../../config/logger';
import { DatabaseService } from '../database/DatabaseService';
import invoicesRouter from './routes/invoices';
import customersRouter from './routes/customers';
import reportsRouter from './routes/reports';
import syncRouter from './routes/sync';

export class APIServer {
  private app: express.Application;
  private config: APIConfig;
  private dbService: DatabaseService;

  constructor(config: APIConfig, dbService: DatabaseService) {
    this.app = express();
    this.config = config;
    this.dbService = dbService;
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  private setupMiddleware(): void {
    // أمان أساسي
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(express.json());

    // الحد من معدل الطلبات
    if (this.config.rateLimiting.enabled) {
      const limiter = rateLimit({
        windowMs: this.config.rateLimiting.windowMs,
        max: this.config.rateLimiting.maxRequests,
        message: 'تم تجاوز الحد المسموح من الطلبات',
      });
      this.app.use(limiter);
    }

    // المصادقة
    this.app.use(authenticateRequest(this.config.auth));

    // سجل الطلبات
    this.app.use((req, _res, next) => {
      logger.info('طلب API', {
        method: req.method,
        path: req.path,
        ip: req.ip,
      });
      next();
    });
  }

  private setupRoutes(): void {
    // توثيق API
    this.app.get('/api/docs', (_req, res) => {
      res.json(this.generateApiDocs());
    });

    // مسارات API
  this.app.use('/api/v1/invoices', invoicesRouter(this.dbService));
  this.app.use('/api/v1/customers', customersRouter());
  this.app.use('/api/v1/reports', reportsRouter());
  this.app.use('/api/v1/sync', syncRouter());

    // فحص الصحة
    this.app.get('/api/health', (_req, res) => {
      res.json({ status: 'ok', timestamp: new Date() });
    });
  }

  private setupErrorHandling(): void {
    // معالجة الأخطاء
    this.app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error('خطأ في API', { error: err });
      
      res.status(500).json({
        status: 'error',
        message: err.message,
        timestamp: new Date(),
      });
    });
  }

  private generateApiDocs(): object {
    return {
      version: '1.0',
      endpoints: {
        invoices: {
          get: '/api/v1/invoices',
          post: '/api/v1/invoices',
          getById: '/api/v1/invoices/:id',
          // ...المزيد من النقاط النهائية
        },
        customers: {
          get: '/api/v1/customers',
          post: '/api/v1/customers',
          getById: '/api/v1/customers/:id',
          // ...المزيد من النقاط النهائية
        },
        reports: {
          sales: '/api/v1/reports/sales',
          purchases: '/api/v1/reports/purchases',
          tax: '/api/v1/reports/tax',
          // ...المزيد من النقاط النهائية
        },
        sync: {
          status: '/api/v1/sync/status',
          start: '/api/v1/sync/start',
          // ...المزيد من النقاط النهائية
        },
      },
    };
  }

  public start(): void {
    this.app.listen(this.config.port, () => {
  logger.info('تم بدء خادم API', { port: this.config.port });
    });
  }

  public stop(): void {
    // إيقاف الخادم بشكل آمن
  }
}