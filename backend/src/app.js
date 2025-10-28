"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var cors_1 = require("cors");
var helmet_1 = require("helmet");
var morgan_1 = require("morgan");
var swagger_ui_express_1 = require("swagger-ui-express");
var env_1 = require("./config/env");
// ...existing code...
var swagger_1 = require("./utils/swagger");
var authRoutes_1 = require("./routes/authRoutes");
var companyRoutes_1 = require("./routes/companyRoutes");
var invoiceRoutes_1 = require("./routes/invoiceRoutes");
var fileRoutes_1 = require("./routes/fileRoutes");
var etaRoutes_1 = require("./routes/etaRoutes");
var errorHandler_1 = require("./middlewares/errorHandler");
// Initialize express app
var app = (0, express_1.default)();
// Middleware
app.use((0, helmet_1.default)()); // Security headers
// Health Check Endpoint
app.get('/', function (_req, res) {
    res.json({
        status: 'ok',
        service: 'Egyptian E-Invoice API',
        timestamp: new Date().toISOString()
    });
});
// Configure CORS
app.use((0, cors_1.default)({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express_1.default.json()); // Parse JSON bodies
app.use(express_1.default.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use((0, morgan_1.default)('combined')); // HTTP request logging
// Swagger documentation
if (env_1.default.NODE_ENV === 'development') {
    app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.default));
    app.get('/api-docs.json', function (_req, res) {
        res.setHeader('Content-Type', 'application/json');
        res.send(swagger_1.default);
    });
}
// Health Check endpoint
app.get('/health', function (_req, res) {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/companies', companyRoutes_1.default);
app.use('/api/invoices', invoiceRoutes_1.default);
app.use('/api/files', fileRoutes_1.default);
app.use('/api/eta', etaRoutes_1.default);
// Error handling middleware
app.use(errorHandler_1.errorHandler);
app.use(errorHandler_1.notFound);
exports.default = app;
