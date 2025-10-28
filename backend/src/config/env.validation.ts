import dotenv from 'dotenv';
import { z } from 'zod';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Environment Variables Schema
 * مخطط متغيرات البيئة مع التحقق من الصحة
 */
const envSchema = z.object({
  // Node Environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // Server Configuration
  PORT: z.string().transform(Number).pipe(z.number().min(1).max(65535)).default('5000'),
  HOST: z.string().default('0.0.0.0'),
  
  // Database
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  
  // Security
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('24h'),
  REFRESH_TOKEN_SECRET: z.string().min(32, 'REFRESH_TOKEN_SECRET must be at least 32 characters').optional(),
  ENCRYPTION_KEY: z.string().min(32, 'ENCRYPTION_KEY must be at least 32 characters').optional(),
  
  // ETA API Configuration
  ETA_API_URL: z.string().url('Invalid ETA_API_URL').default('https://api.preprod.eta.gov.eg'),
  ETA_API_VERSION: z.string().default('v1.0'),
  ETA_CLIENT_ID: z.string().optional(),
  ETA_CLIENT_SECRET: z.string().optional(),
  
  // CORS Configuration
  ALLOWED_ORIGINS: z.string().default('http://localhost:5173'),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).pipe(z.number().positive()).default('900000'), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).pipe(z.number().positive()).default('100'),
  
  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_FILE_PATH: z.string().default('./logs'),
  
  // Backup Configuration
  BACKUP_INTERVAL: z.string().transform(Number).pipe(z.number().positive()).default('86400000'), // 24 hours
  BACKUP_RETENTION_DAYS: z.string().transform(Number).pipe(z.number().positive()).default('30'),
  MAX_BACKUP_SIZE: z.string().transform(Number).pipe(z.number().positive()).default('104857600'), // 100MB
  
  // Trial Configuration
  TRIAL_LIMIT: z.string().transform(Number).pipe(z.number().positive()).default('5'),
});

/**
 * Validate and parse environment variables
 * التحقق من صحة متغيرات البيئة وتحليلها
 */
export function validateEnv() {
  try {
    const parsed = envSchema.parse(process.env);
    return parsed;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Environment validation failed:');
      error.errors.forEach((err) => {
        console.error(`   ${err.path.join('.')}: ${err.message}`);
      });
      process.exit(1);
    }
    throw error;
  }
}

/**
 * Validated environment variables
 * متغيرات البيئة المتحقق منها
 */
export type Env = z.infer<typeof envSchema>;

/**
 * Get validated environment variables
 * الحصول على متغيرات البيئة المتحقق منها
 */
export const env = validateEnv();

export default env;
