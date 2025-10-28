import cors, { CorsOptions } from 'cors';
import { env } from './env.validation';
import logger from './logger';

/**
 * CORS Configuration
 * إعدادات CORS الآمنة
 */
const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim());

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) {
      return callback(null, true);
    }

    // Check if origin is allowed
    if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn('CORS blocked request from origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-Request-ID',
    'X-Client-ID',
  ],
  exposedHeaders: ['X-Total-Count', 'X-Page-Number', 'X-Page-Size'],
  maxAge: 86400, // 24 hours
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

/**
 * Development CORS (more permissive)
 * CORS للتطوير (أكثر تساهلاً)
 */
const devCorsOptions: CorsOptions = {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: '*',
};

/**
 * Get CORS middleware based on environment
 * الحصول على middleware CORS بناءً على البيئة
 */
export const getCorsMiddleware = () => {
  const isDevelopment = env.NODE_ENV === 'development';
  const options = isDevelopment ? devCorsOptions : corsOptions;

  logger.info('CORS Configuration:', {
    environment: env.NODE_ENV,
    allowedOrigins: isDevelopment ? 'All (Development Mode)' : allowedOrigins,
  });

  return cors(options);
};

export default getCorsMiddleware();
