import { config } from 'dotenv';
import { z } from 'zod';

// Load environment variables
config();

// Environment variables schema
const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().default('file:./dev.db'),
  
  // Server
  PORT: z.string().default('5000').transform(Number),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // JWT
  JWT_SECRET: z.string().default('your-secret-key'),
  JWT_EXPIRES_IN: z.string().default('30d'),
  
  // Trial Mode
  TRIAL_LIMIT: z.string().default('30').transform(Number),
  
  // ETA Configuration
  ETA_API_URL: z.string().optional(),
  ETA_CLIENT_ID: z.string().optional(),
  ETA_CLIENT_SECRET: z.string().optional(),
  ETA_TOKEN_PIN: z.string().optional(),
  
  // File Upload
  MAX_FILE_SIZE: z.string().default('5242880').transform(Number), // 5MB default
  UPLOAD_DIR: z.string().default('uploads')
});

// Validate and export environment variables
const env = envSchema.parse(process.env);

export default env;