/**
 * Base Application Error
 * الخطأ الأساسي للتطبيق
 */
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'INTERNAL_ERROR',
    public isOperational: boolean = true,
    public details?: any
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      details: this.details,
      ...(process.env.NODE_ENV === 'development' && { stack: this.stack })
    };
  }
}

/**
 * ETA API Error
 * خطأ في التواصل مع منظومة الضرائب
 */
export class ETAError extends AppError {
  constructor(
    message: string,
    code: string = 'ETA_ERROR',
    statusCode: number = 500,
    public originalError?: Error,
    details?: any
  ) {
    super(message, statusCode, code, true, details);
    this.name = 'ETAError';
  }
}

/**
 * Authentication Error
 * خطأ في المصادقة
 */
export class AuthenticationError extends AppError {
  constructor(
    message: string = 'Authentication failed',
    code: string = 'AUTH_FAILED',
    details?: any
  ) {
    super(message, 401, code, true, details);
    this.name = 'AuthenticationError';
  }
}

/**
 * Authorization Error
 * خطأ في الصلاحيات
 */
export class AuthorizationError extends AppError {
  constructor(
    message: string = 'Insufficient permissions',
    code: string = 'FORBIDDEN',
    details?: any
  ) {
    super(message, 403, code, true, details);
    this.name = 'AuthorizationError';
  }
}

/**
 * Validation Error
 * خطأ في التحقق من صحة البيانات
 */
export class ValidationError extends AppError {
  constructor(
    message: string = 'Validation failed',
    code: string = 'VALIDATION_ERROR',
    public validationErrors?: any[]
  ) {
    super(message, 400, code, true, { validationErrors });
    this.name = 'ValidationError';
  }
}

/**
 * Database Error
 * خطأ في قاعدة البيانات
 */
export class DatabaseError extends AppError {
  constructor(
    message: string = 'Database operation failed',
    code: string = 'DATABASE_ERROR',
    public query?: string,
    details?: any
  ) {
    super(message, 500, code, false, { query, ...details });
    this.name = 'DatabaseError';
  }
}

/**
 * Not Found Error
 * خطأ عدم العثور على المورد
 */
export class NotFoundError extends AppError {
  constructor(
    resource: string = 'Resource',
    code: string = 'NOT_FOUND',
    details?: any
  ) {
    super(`${resource} not found`, 404, code, true, details);
    this.name = 'NotFoundError';
  }
}

/**
 * Rate Limit Error
 * خطأ تجاوز معدل الطلبات
 */
export class RateLimitError extends AppError {
  constructor(
    message: string = 'Too many requests',
    code: string = 'RATE_LIMIT_EXCEEDED',
    public retryAfter?: number
  ) {
    super(message, 429, code, true, { retryAfter });
    this.name = 'RateLimitError';
  }
}

/**
 * Token Error
 * خطأ في الرموز المميزة
 */
export class TokenError extends AppError {
  constructor(
    message: string = 'Invalid token',
    code: string = 'TOKEN_ERROR',
    details?: any
  ) {
    super(message, 401, code, true, details);
    this.name = 'TokenError';
  }
}

/**
 * Configuration Error
 * خطأ في التكوين
 */
export class ConfigurationError extends AppError {
  constructor(
    message: string = 'Configuration error',
    code: string = 'CONFIG_ERROR',
    details?: any
  ) {
    super(message, 500, code, false, details);
    this.name = 'ConfigurationError';
  }
}

/**
 * Network Error
 * خطأ في الشبكة
 */
export class NetworkError extends AppError {
  constructor(
    message: string = 'Network error',
    code: string = 'NETWORK_ERROR',
    public url?: string,
    details?: any
  ) {
    super(message, 503, code, true, { url, ...details });
    this.name = 'NetworkError';
  }
}
