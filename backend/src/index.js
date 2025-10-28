"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
var express_1 = require("express");
var cors_1 = require("cors");
var helmet_1 = require("helmet");
var compression_1 = require("compression");
var container_1 = require("./container");
var routes_1 = require("./services/permissions/routes");
var logger_1 = require("./config/logger");
// إنشاء تطبيق Express
var app = (0, express_1.default)();
// الإعدادات الأساسية
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use((0, compression_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// تسجيل المسارات
app.use('/api/permissions', routes_1.permissionsRouter);
// معالج الأخطاء العام
app.use(function (err, _req, res, _next) {
    logger_1.default.error('حدث خطأ غير متوقع', { error: err });
    res.status(500).json({
        message: 'حدث خطأ داخلي في الخادم',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});
// بدء تشغيل الخادم
var PORT = process.env.PORT || 3000;
app.listen(PORT, function () {
    logger_1.default.info("\u0627\u0644\u062E\u0627\u062F\u0645 \u064A\u0639\u0645\u0644 \u0639\u0644\u0649 \u0627\u0644\u0645\u0646\u0641\u0630 ".concat(PORT));
    // تهيئة قاعدة البيانات
    var prisma = container_1.container.get('PrismaClient');
    prisma.$connect()
        .then(function () {
        logger_1.default.info('تم الاتصال بقاعدة البيانات بنجاح');
    })
        .catch(function (error) {
        logger_1.default.error('فشل الاتصال بقاعدة البيانات', { error: error });
        process.exit(1);
    });
});
