import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';

/**
 * Performance metrics storage
 */
interface PerformanceMetrics {
  totalRequests: number;
  slowRequests: number;
  errorRequests: number;
  averageResponseTime: number;
  requestsByEndpoint: Map<string, EndpointMetrics>;
}

interface EndpointMetrics {
  count: number;
  totalTime: number;
  avgTime: number;
  minTime: number;
  maxTime: number;
  errors: number;
}

const metrics: PerformanceMetrics = {
  totalRequests: 0,
  slowRequests: 0,
  errorRequests: 0,
  averageResponseTime: 0,
  requestsByEndpoint: new Map(),
};

// Threshold for slow requests (in milliseconds)
const SLOW_REQUEST_THRESHOLD = 1000;

/**
 * Performance monitoring middleware
 * Middleware لمراقبة الأداء
 */
export const performanceMonitor = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const endpoint = `${req.method} ${req.route?.path || req.path}`;

  // Capture response finish event
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;

    // Update global metrics
    metrics.totalRequests++;
    
    if (duration > SLOW_REQUEST_THRESHOLD) {
      metrics.slowRequests++;
      logger.warn('Slow request detected', {
        method: req.method,
        url: req.url,
        duration: `${duration}ms`,
        statusCode,
      });
    }

    if (statusCode >= 400) {
      metrics.errorRequests++;
    }

    // Update average response time
    metrics.averageResponseTime = 
      (metrics.averageResponseTime * (metrics.totalRequests - 1) + duration) / 
      metrics.totalRequests;

    // Update endpoint-specific metrics
    updateEndpointMetrics(endpoint, duration, statusCode >= 400);

    // Log request completion
    logger.info('Request completed', {
      method: req.method,
      url: req.url,
      statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: (req as any).user?.id,
    });
  });

  next();
};

/**
 * Update metrics for specific endpoint
 * تحديث المقاييس لنقطة نهاية محددة
 */
function updateEndpointMetrics(endpoint: string, duration: number, isError: boolean) {
  const existing = metrics.requestsByEndpoint.get(endpoint);

  if (existing) {
    existing.count++;
    existing.totalTime += duration;
    existing.avgTime = existing.totalTime / existing.count;
    existing.minTime = Math.min(existing.minTime, duration);
    existing.maxTime = Math.max(existing.maxTime, duration);
    if (isError) existing.errors++;
  } else {
    metrics.requestsByEndpoint.set(endpoint, {
      count: 1,
      totalTime: duration,
      avgTime: duration,
      minTime: duration,
      maxTime: duration,
      errors: isError ? 1 : 0,
    });
  }
}

/**
 * Get current performance metrics
 * الحصول على مقاييس الأداء الحالية
 */
export function getMetrics(): PerformanceMetrics {
  return {
    ...metrics,
    requestsByEndpoint: new Map(metrics.requestsByEndpoint),
  };
}

/**
 * Reset performance metrics
 * إعادة تعيين مقاييس الأداء
 */
export function resetMetrics(): void {
  metrics.totalRequests = 0;
  metrics.slowRequests = 0;
  metrics.errorRequests = 0;
  metrics.averageResponseTime = 0;
  metrics.requestsByEndpoint.clear();
}

/**
 * Get formatted metrics report
 * الحصول على تقرير مقاييس منسق
 */
export function getMetricsReport(): string {
  const endpointMetrics = Array.from(metrics.requestsByEndpoint.entries())
    .map(([endpoint, data]) => ({
      endpoint,
      ...data,
    }))
    .sort((a, b) => b.count - a.count);

  return `
=== Performance Metrics Report ===

Total Requests: ${metrics.totalRequests}
Slow Requests (>${SLOW_REQUEST_THRESHOLD}ms): ${metrics.slowRequests} (${((metrics.slowRequests / metrics.totalRequests) * 100).toFixed(2)}%)
Error Requests: ${metrics.errorRequests} (${((metrics.errorRequests / metrics.totalRequests) * 100).toFixed(2)}%)
Average Response Time: ${metrics.averageResponseTime.toFixed(2)}ms

=== Top Endpoints ===
${endpointMetrics.slice(0, 10).map((data, index) => `
${index + 1}. ${data.endpoint}
   Requests: ${data.count}
   Avg Time: ${data.avgTime.toFixed(2)}ms
   Min Time: ${data.minTime}ms
   Max Time: ${data.maxTime}ms
   Errors: ${data.errors}
`).join('')}
`;
}

/**
 * Log metrics periodically
 * تسجيل المقاييس بشكل دوري
 */
export function startMetricsLogging(intervalMs: number = 300000): NodeJS.Timeout {
  return setInterval(() => {
    logger.info('Performance Metrics', {
      totalRequests: metrics.totalRequests,
      slowRequests: metrics.slowRequests,
      errorRequests: metrics.errorRequests,
      avgResponseTime: metrics.averageResponseTime.toFixed(2),
    });

    // Log top 5 endpoints
    const topEndpoints = Array.from(metrics.requestsByEndpoint.entries())
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 5)
      .map(([endpoint, data]) => ({
        endpoint,
        count: data.count,
        avgTime: data.avgTime.toFixed(2),
      }));

    if (topEndpoints.length > 0) {
      logger.info('Top Endpoints', { endpoints: topEndpoints });
    }
  }, intervalMs);
}

/**
 * Request size tracking middleware
 * Middleware لتتبع حجم الطلبات
 */
export const requestSizeMonitor = (req: Request, res: Response, next: NextFunction) => {
  const contentLength = req.get('content-length');
  
  if (contentLength) {
    const sizeInMB = parseInt(contentLength) / (1024 * 1024);
    
    if (sizeInMB > 10) { // Alert if request size > 10MB
      logger.warn('Large request detected', {
        method: req.method,
        url: req.url,
        size: `${sizeInMB.toFixed(2)}MB`,
        ip: req.ip,
      });
    }
  }
  
  next();
};

/**
 * Memory usage monitoring
 * مراقبة استخدام الذاكرة
 */
export function startMemoryMonitoring(intervalMs: number = 60000): NodeJS.Timeout {
  return setInterval(() => {
    const memoryUsage = process.memoryUsage();
    const heapUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024);
    const heapUsedPercentage = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;

    logger.info('Memory Usage', {
      heapUsedMB,
      heapTotalMB,
      heapUsedPercentage: heapUsedPercentage.toFixed(2),
      rss: Math.round(memoryUsage.rss / 1024 / 1024),
    });

    // Alert if memory usage is high
    if (heapUsedPercentage > 85) {
      logger.warn('High memory usage detected', {
        heapUsedPercentage: heapUsedPercentage.toFixed(2),
        heapUsedMB,
      });
    }
  }, intervalMs);
}
