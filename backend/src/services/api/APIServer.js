"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.APIServer = void 0;
var express_1 = require("express");
var cors_1 = require("cors");
var helmet_1 = require("helmet");
var express_rate_limit_1 = require("express-rate-limit");
var AuthMiddleware_1 = require("../security/AuthMiddleware");
var logger_1 = require("../../config/logger");
var invoices_1 = require("./routes/invoices");
var customers_1 = require("./routes/customers");
var reports_1 = require("./routes/reports");
var sync_1 = require("./routes/sync");
var APIServer = /** @class */ (function () {
    function APIServer(config, dbService) {
        this.app = (0, express_1.default)();
        this.config = config;
        this.dbService = dbService;
        this.setupMiddleware();
        this.setupRoutes();
        this.setupErrorHandling();
    }
    APIServer.prototype.setupMiddleware = function () {
        // أمان أساسي
        this.app.use((0, helmet_1.default)());
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json());
        // الحد من معدل الطلبات
        if (this.config.rateLimiting.enabled) {
            var limiter = (0, express_rate_limit_1.default)({
                windowMs: this.config.rateLimiting.windowMs,
                max: this.config.rateLimiting.maxRequests,
                message: 'تم تجاوز الحد المسموح من الطلبات',
            });
            this.app.use(limiter);
        }
        // المصادقة
        this.app.use((0, AuthMiddleware_1.authenticateRequest)(this.config.auth));
        // سجل الطلبات
        this.app.use(function (req, _res, next) {
            logger_1.default.info('طلب API', {
                method: req.method,
                path: req.path,
                ip: req.ip,
            });
            next();
        });
    };
    APIServer.prototype.setupRoutes = function () {
        var _this = this;
        // توثيق API
        this.app.get('/api/docs', function (_req, res) {
            res.json(_this.generateApiDocs());
        });
        // مسارات API
        this.app.use('/api/v1/invoices', (0, invoices_1.default)(this.dbService));
        this.app.use('/api/v1/customers', (0, customers_1.default)());
        this.app.use('/api/v1/reports', (0, reports_1.default)());
        this.app.use('/api/v1/sync', (0, sync_1.default)());
        // فحص الصحة
        this.app.get('/api/health', function (_req, res) {
            res.json({ status: 'ok', timestamp: new Date() });
        });
    };
    APIServer.prototype.setupErrorHandling = function () {
        // معالجة الأخطاء
        this.app.use(function (err, _req, res, _next) {
            logger_1.default.error('خطأ في API', { error: err });
            res.status(500).json({
                status: 'error',
                message: err.message,
                timestamp: new Date(),
            });
        });
    };
    APIServer.prototype.generateApiDocs = function () {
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
    };
    APIServer.prototype.start = function () {
        var _this = this;
        this.app.listen(this.config.port, function () {
            logger_1.default.info('تم بدء خادم API', { port: _this.config.port });
        });
    };
    APIServer.prototype.stop = function () {
        // إيقاف الخادم بشكل آمن
    };
    return APIServer;
}());
exports.APIServer = APIServer;
