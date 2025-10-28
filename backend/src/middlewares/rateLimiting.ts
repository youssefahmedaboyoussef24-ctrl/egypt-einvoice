import rateLimit from 'express-rate-limit';
import { env } from '../config/env.validation';
import logger from '../config/logger';

/**
 * Global Rate Limiter
 * محدد معدل الطلبات العام
 */
export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: {
    error: 'Too many requests',
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'You have exceeded the request limit. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Rate limit exceeded:', {
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      error: 'Too many requests',
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'You have exceeded the request limit. Please try again later.',
    });
  },
});

/**
 * Authentication Rate Limiter (Stricter)
 * محدد معدل طلبات المصادقة (أكثر صرامة)
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true,
  message: {
    error: 'Too many authentication attempts',
    code: 'AUTH_RATE_LIMIT_EXCEEDED',
    message: 'Too many failed login attempts. Please try again after 15 minutes.',
  },
  handler: (req, res) => {
    logger.warn('Auth rate limit exceeded:', {
      ip: req.ip,
      path: req.path,
    });
    res.status(429).json({
      error: 'Too many authentication attempts',
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many failed login attempts. Please try again after 15 minutes.',
      retryAfter: 900, // 15 minutes in seconds
    });
  },
});

/**
 * API Rate Limiter (Per User)
 * محدد معدل طلبات API (لكل مستخدم)
 */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute
  keyGenerator: (req) => {
    // Use user ID if authenticated, otherwise use IP
    return (req as any).user?.id || req.ip;
  },
  message: {
    error: 'API rate limit exceeded',
    code: 'API_RATE_LIMIT_EXCEEDED',
    message: 'You have made too many API requests. Please slow down.',
  },
});

/**
 * ETA Submission Rate Limiter
 * محدد معدل طلبات الإرسال لـ ETA
 */
export const etaSubmissionRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 submissions per minute
  keyGenerator: (req) => {
    const companyId = (req as any).user?.companyId || req.ip;
    return `eta:${companyId}`;
  },
  message: {
    error: 'ETA submission rate limit exceeded',
    code: 'ETA_RATE_LIMIT_EXCEEDED',
    message: 'Too many document submissions. Please wait before submitting again.',
  },
  handler: (req, res) => {
    logger.warn('ETA submission rate limit exceeded:', {
      companyId: (req as any).user?.companyId,
      ip: req.ip,
    });
    res.status(429).json({
      error: 'ETA submission rate limit exceeded',
      code: 'ETA_RATE_LIMIT_EXCEEDED',
      message: 'Too many document submissions. Please wait before submitting again.',
      retryAfter: 60,
    });
  },
});

/**
 * Search Rate Limiter
 * محدد معدل طلبات البحث
 */
export const searchRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 searches per minute
  message: {
    error: 'Search rate limit exceeded',
    code: 'SEARCH_RATE_LIMIT_EXCEEDED',
    message: 'Too many search requests. Please wait before searching again.',
  },
});

/**
 * Export Rate Limiter
 * محدد معدل طلبات التصدير
 */
export const exportRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 exports per minute
  message: {
    error: 'Export rate limit exceeded',
    code: 'EXPORT_RATE_LIMIT_EXCEEDED',
    message: 'Too many export requests. Please wait before exporting again.',
  },
});
