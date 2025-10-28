"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var dotenv_1 = require("dotenv");
var zod_1 = require("zod");
// Load environment variables
(0, dotenv_1.config)();
// Environment variables schema
var envSchema = zod_1.z.object({
    // Database
    DATABASE_URL: zod_1.z.string().default('file:./dev.db'),
    // Server
    PORT: zod_1.z.string().default('5000').transform(Number),
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    // JWT
    JWT_SECRET: zod_1.z.string().default('your-secret-key'),
    JWT_EXPIRES_IN: zod_1.z.string().default('30d'),
    // Trial Mode
    TRIAL_LIMIT: zod_1.z.string().default('30').transform(Number),
    // ETA Configuration
    ETA_API_URL: zod_1.z.string().optional(),
    ETA_CLIENT_ID: zod_1.z.string().optional(),
    ETA_CLIENT_SECRET: zod_1.z.string().optional(),
    ETA_TOKEN_PIN: zod_1.z.string().optional(),
    // File Upload
    MAX_FILE_SIZE: zod_1.z.string().default('5242880').transform(Number), // 5MB default
    UPLOAD_DIR: zod_1.z.string().default('uploads')
});
// Validate and export environment variables
var env = envSchema.parse(process.env);
exports.default = env;
