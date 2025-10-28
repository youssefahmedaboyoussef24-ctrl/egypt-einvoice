"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    port: process.env.PORT || 3000,
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
    jwtExpiration: process.env.JWT_EXPIRATION || '1d',
    etaApiUrl: process.env.ETA_API_URL || 'https://api.eta.gov.eg/api',
    etaClientId: process.env.ETA_CLIENT_ID,
    etaClientSecret: process.env.ETA_CLIENT_SECRET,
    etaApiVersion: process.env.ETA_API_VERSION || 'v1.0',
    uploadDir: process.env.UPLOAD_DIR || './uploads',
    backupDir: process.env.BACKUP_DIR || './backups',
    logDir: process.env.LOG_DIR || './logs',
    maxFileSize: process.env.MAX_FILE_SIZE || '10mb',
    allowedFileTypes: ((_a = process.env.ALLOWED_FILE_TYPES) === null || _a === void 0 ? void 0 : _a.split(',')) || ['.pdf', '.jpg', '.png', '.xml'],
    autoBackupEnabled: process.env.AUTO_BACKUP_ENABLED === 'true',
    autoBackupInterval: process.env.AUTO_BACKUP_INTERVAL || '0 0 * * *', // Every day at midnight
    maxBackupAge: process.env.MAX_BACKUP_AGE || '30d',
    trialInvoiceLimit: parseInt(process.env.TRIAL_INVOICE_LIMIT || '10'),
    defaultLanguage: process.env.DEFAULT_LANGUAGE || 'ar',
    defaultTheme: process.env.DEFAULT_THEME || 'light',
    defaultCurrency: process.env.DEFAULT_CURRENCY || 'EGP',
};
