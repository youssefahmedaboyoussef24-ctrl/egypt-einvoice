"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.container = void 0;
require("reflect-metadata");
var inversify_1 = require("inversify");
var client_1 = require("@prisma/client");
var AdvancedPermissionsServiceV2_1 = require("./services/permissions/AdvancedPermissionsServiceV2");
var PermissionsController_1 = require("./services/permissions/PermissionsController");
var authMiddleware_1 = require("./services/middleware/authMiddleware");
var SecureLocalStorageService_1 = require("./services/storage/SecureLocalStorageService");
// إنشاء حاوية جديدة
var container = new inversify_1.Container();
exports.container = container;
// تسجيل الخدمات الأساسية
container.bind('PrismaClient').toConstantValue(new client_1.PrismaClient({
    log: ['error', 'warn'],
    errorFormat: 'minimal'
}));
// تسجيل خدمات التخزين
container.bind('SecureLocalStorageService').to(SecureLocalStorageService_1.SecureLocalStorageService);
// تسجيل خدمات الصلاحيات
container.bind('PermissionsService').to(AdvancedPermissionsServiceV2_1.AdvancedPermissionsService);
container.bind('PermissionsController').to(PermissionsController_1.PermissionsController);
container.bind('AuthMiddleware').to(authMiddleware_1.AuthMiddleware);
