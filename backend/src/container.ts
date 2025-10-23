import 'reflect-metadata';
import { Container } from 'inversify';
import { PrismaClient } from '@prisma/client';
import { AdvancedPermissionsService } from './services/permissions/AdvancedPermissionsServiceV2';
import { PermissionsController } from './services/permissions/PermissionsController';
import { AuthMiddleware } from './services/middleware/authMiddleware';
import { SecureLocalStorageService } from './services/storage/SecureLocalStorageService';

// إنشاء حاوية جديدة
const container = new Container();

// تسجيل الخدمات الأساسية
container.bind<PrismaClient>('PrismaClient').toConstantValue(new PrismaClient({
  log: ['error', 'warn'],
  errorFormat: 'minimal'
}));

// تسجيل خدمات التخزين
container.bind<SecureLocalStorageService>('SecureLocalStorageService').to(SecureLocalStorageService);

// تسجيل خدمات الصلاحيات
container.bind<AdvancedPermissionsService>('PermissionsService').to(AdvancedPermissionsService);
container.bind<PermissionsController>('PermissionsController').to(PermissionsController);
container.bind<AuthMiddleware>('AuthMiddleware').to(AuthMiddleware);

export { container };