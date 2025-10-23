import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { container } from './container';
import { permissionsRouter } from './services/permissions/routes';
import logger from './config/logger';
import { PrismaClient } from '@prisma/client';

// إنشاء تطبيق Express
const app = express();

// الإعدادات الأساسية
app.use(helmet());
app.use(cors());
app.use((compression() as unknown) as express.RequestHandler);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// تسجيل المسارات
app.use('/api/permissions', permissionsRouter);

// معالج الأخطاء العام
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error('حدث خطأ غير متوقع', { error: err });
  res.status(500).json({
    message: 'حدث خطأ داخلي في الخادم',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// بدء تشغيل الخادم
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`الخادم يعمل على المنفذ ${PORT}`);
  
  // تهيئة قاعدة البيانات
  const prisma = container.get<PrismaClient>('PrismaClient');
  prisma.$connect()
    .then(() => {
      logger.info('تم الاتصال بقاعدة البيانات بنجاح');
    })
    .catch((error) => {
      logger.error('فشل الاتصال بقاعدة البيانات', { error });
      process.exit(1);
    });
});