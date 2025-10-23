import { RateLimiterMemory } from 'rate-limiter-flexible';
import logger from '../config/logger';

/**
 * Service for managing rate limiting to prevent abuse
 * خدمة لإدارة الحد من معدل الطلبات لمنع إساءة الاستخدام
 */
export class RateLimiter {
  private static instance: RateLimiter;
  private limiter: RateLimiterMemory;

  private constructor() {
    // تكوين الحد من معدل الطلبات: 100 طلب لكل دقيقة
    this.limiter = new RateLimiterMemory({
      points: 100, // عدد الطلبات المسموح بها
      duration: 60, // خلال فترة (بالثواني)
      blockDuration: 60 * 5, // مدة الحظر عند تجاوز الحد (5 دقائق)
    });
  }

  public static getInstance(): RateLimiter {
    if (!RateLimiter.instance) {
      RateLimiter.instance = new RateLimiter();
    }
    return RateLimiter.instance;
  }

  /**
   * التحقق من معدل الطلبات لمعرف معين
   * @param identifier معرف المستخدم أو عنوان IP
   */
  public async checkRateLimit(identifier: string): Promise<boolean> {
    try {
      await this.limiter.consume(identifier);
      return true;
    } catch (error) {
      logger.warn(`Rate limit exceeded for ${identifier}`, { error });
      return false;
    }
  }
}