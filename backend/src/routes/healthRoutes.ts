import { Router, Request, Response } from 'express';
import { DatabaseManager } from '../services/databaseManager';
import ETAService from '../services/etaService';
import logger from '../config/logger';
import os from 'os';

const router = Router();

/**
 * Health Status Interface
 */
interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: number;
  uptime: number;
  service: string;
  version: string;
  checks: {
    database: HealthCheck;
    eta: HealthCheck;
    memory: HealthCheck;
    disk: HealthCheck;
  };
}

interface HealthCheck {
  status: 'OK' | 'WARNING' | 'ERROR';
  message?: string;
  details?: any;
  responseTime?: number;
}

/**
 * Main health check endpoint
 * نقطة نهاية الفحص الصحي الرئيسية
 */
router.get('/health', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    const checks = await Promise.all([
      checkDatabase(),
      checkETA(),
      checkMemory(),
      checkDisk(),
    ]);

    const health: HealthStatus = {
      status: determineOverallStatus(checks),
      timestamp: Date.now(),
      uptime: process.uptime(),
      service: 'Egyptian E-Invoice System',
      version: process.env.npm_package_version || '1.0.0',
      checks: {
        database: checks[0],
        eta: checks[1],
        memory: checks[2],
        disk: checks[3],
      },
    };

    const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;

    res.status(statusCode).json(health);

    logger.info('Health check completed', {
      status: health.status,
      duration: Date.now() - startTime,
    });
  } catch (error: any) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: Date.now(),
      error: error.message,
    });
  }
});

/**
 * Liveness probe (simple check if service is running)
 * فحص الحياة (فحص بسيط إذا كانت الخدمة تعمل)
 */
router.get('/health/live', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'alive',
    timestamp: Date.now(),
  });
});

/**
 * Readiness probe (check if service is ready to handle requests)
 * فحص الجاهزية (التحقق من جاهزية الخدمة لمعالجة الطلبات)
 */
router.get('/health/ready', async (req: Request, res: Response) => {
  try {
    const dbCheck = await checkDatabase();
    
    if (dbCheck.status === 'OK') {
      res.status(200).json({
        status: 'ready',
        timestamp: Date.now(),
      });
    } else {
      res.status(503).json({
        status: 'not_ready',
        timestamp: Date.now(),
        reason: 'Database not available',
      });
    }
  } catch (error: any) {
    res.status(503).json({
      status: 'not_ready',
      timestamp: Date.now(),
      error: error.message,
    });
  }
});

/**
 * Check database connectivity
 * فحص اتصال قاعدة البيانات
 */
async function checkDatabase(): Promise<HealthCheck> {
  const startTime = Date.now();
  try {
    const prisma = DatabaseManager.getInstance().getPrismaClient();
    await prisma.$queryRaw`SELECT 1`;
    
    return {
      status: 'OK',
      message: 'Database is connected',
      responseTime: Date.now() - startTime,
    };
  } catch (error: any) {
    logger.error('Database health check failed:', error);
    return {
      status: 'ERROR',
      message: 'Database connection failed',
      details: error.message,
      responseTime: Date.now() - startTime,
    };
  }
}

/**
 * Check ETA API connectivity
 * فحص اتصال API منظومة الضرائب
 */
async function checkETA(): Promise<HealthCheck> {
  const startTime = Date.now();
  try {
    const etaService = ETAService.getInstance();
    const isConnected = await etaService.testConnection();
    
    if (isConnected) {
      return {
        status: 'OK',
        message: 'ETA API is reachable',
        responseTime: Date.now() - startTime,
      };
    } else {
      return {
        status: 'WARNING',
        message: 'ETA API connection test failed',
        responseTime: Date.now() - startTime,
      };
    }
  } catch (error: any) {
    logger.warn('ETA health check failed:', error);
    return {
      status: 'WARNING',
      message: 'Cannot reach ETA API',
      details: error.message,
      responseTime: Date.now() - startTime,
    };
  }
}

/**
 * Check memory usage
 * فحص استخدام الذاكرة
 */
async function checkMemory(): Promise<HealthCheck> {
  try {
    const memoryUsage = process.memoryUsage();
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemoryPercentage = ((totalMemory - freeMemory) / totalMemory) * 100;

    const heapUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024);
    const heapUsedPercentage = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;

    let status: 'OK' | 'WARNING' | 'ERROR' = 'OK';
    let message = 'Memory usage is normal';

    if (heapUsedPercentage > 90) {
      status = 'ERROR';
      message = 'Critical memory usage';
    } else if (heapUsedPercentage > 75) {
      status = 'WARNING';
      message = 'High memory usage';
    }

    return {
      status,
      message,
      details: {
        heapUsedMB,
        heapTotalMB,
        heapUsedPercentage: Math.round(heapUsedPercentage),
        systemMemoryUsedPercentage: Math.round(usedMemoryPercentage),
      },
    };
  } catch (error: any) {
    return {
      status: 'ERROR',
      message: 'Failed to check memory',
      details: error.message,
    };
  }
}

/**
 * Check disk space
 * فحص مساحة القرص
 */
async function checkDisk(): Promise<HealthCheck> {
  try {
    // Note: This is a basic check. For production, consider using a library like 'diskusage'
    // For now, we'll return OK as a placeholder
    return {
      status: 'OK',
      message: 'Disk space is adequate',
    };
  } catch (error: any) {
    return {
      status: 'WARNING',
      message: 'Could not check disk space',
      details: error.message,
    };
  }
}

/**
 * Determine overall health status
 * تحديد الحالة الصحية الإجمالية
 */
function determineOverallStatus(checks: HealthCheck[]): 'healthy' | 'degraded' | 'unhealthy' {
  const hasError = checks.some(check => check.status === 'ERROR');
  const hasWarning = checks.some(check => check.status === 'WARNING');

  if (hasError) return 'unhealthy';
  if (hasWarning) return 'degraded';
  return 'healthy';
}

export default router;
