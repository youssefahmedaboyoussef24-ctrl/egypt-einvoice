import logger from '../config/logger';

/**
 * Cache Entry
 */
interface CacheEntry<T> {
  value: T;
  expiry: number;
}

/**
 * Cache Statistics
 */
interface CacheStats {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  size: number;
  hitRate: number;
}

/**
 * Cache Service
 * خدمة التخزين المؤقت للبيانات
 */
export class CacheService {
  private static instance: CacheService;
  private cache: Map<string, CacheEntry<any>>;
  private defaultTTL: number;
  private maxSize: number;
  private stats: CacheStats;
  private cleanupInterval: NodeJS.Timeout | null = null;

  private constructor(defaultTTL: number = 600000, maxSize: number = 1000) {
    this.cache = new Map();
    this.defaultTTL = defaultTTL; // 10 minutes default
    this.maxSize = maxSize;
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      size: 0,
      hitRate: 0,
    };

    this.startCleanupInterval();
  }

  public static getInstance(defaultTTL?: number, maxSize?: number): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService(defaultTTL, maxSize);
    }
    return CacheService.instance;
  }

  /**
   * Get value from cache
   * الحصول على قيمة من الذاكرة المؤقتة
   */
  public get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      this.stats.misses++;
      this.updateHitRate();
      return null;
    }

    // Check if entry has expired
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      this.stats.misses++;
      this.updateHitRate();
      return null;
    }

    this.stats.hits++;
    this.updateHitRate();
    return entry.value as T;
  }

  /**
   * Set value in cache
   * تعيين قيمة في الذاكرة المؤقتة
   */
  public set<T>(key: string, value: T, ttl?: number): void {
    // Check cache size limit
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      this.evictOldest();
    }

    const expiry = Date.now() + (ttl || this.defaultTTL);
    this.cache.set(key, { value, expiry });
    this.stats.sets++;
    this.stats.size = this.cache.size;

    logger.debug('Cache set', { key, ttl: ttl || this.defaultTTL });
  }

  /**
   * Get or set value (fetch if not in cache)
   * الحصول على القيمة أو تعيينها (جلبها إذا لم تكن في الذاكرة المؤقتة)
   */
  public async getOrSet<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const fresh = await fetchFn();
    this.set(key, fresh, ttl);
    return fresh;
  }

  /**
   * Delete value from cache
   * حذف قيمة من الذاكرة المؤقتة
   */
  public delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    if (deleted) {
      this.stats.deletes++;
      this.stats.size = this.cache.size;
      logger.debug('Cache delete', { key });
    }
    return deleted;
  }

  /**
   * Delete multiple keys by pattern
   * حذف عدة مفاتيح بنمط معين
   */
  public deleteByPattern(pattern: string | RegExp): number {
    const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
    let deletedCount = 0;

    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
        deletedCount++;
      }
    }

    this.stats.deletes += deletedCount;
    this.stats.size = this.cache.size;
    logger.debug('Cache delete by pattern', { pattern: pattern.toString(), deletedCount });

    return deletedCount;
  }

  /**
   * Check if key exists in cache
   * التحقق من وجود مفتاح في الذاكرة المؤقتة
   */
  public has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    // Check expiry
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Clear all cache
   * مسح جميع الذاكرة المؤقتة
   */
  public clear(): void {
    this.cache.clear();
    this.stats.size = 0;
    logger.info('Cache cleared');
  }

  /**
   * Get cache statistics
   * الحصول على إحصائيات الذاكرة المؤقتة
   */
  public getStats(): CacheStats {
    return { ...this.stats };
  }

  /**
   * Get all keys in cache
   * الحصول على جميع المفاتيح في الذاكرة المؤقتة
   */
  public keys(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Get cache size
   * الحصول على حجم الذاكرة المؤقتة
   */
  public size(): number {
    return this.cache.size;
  }

  /**
   * Evict oldest entry from cache
   * إزالة أقدم إدخال من الذاكرة المؤقتة
   */
  private evictOldest(): void {
    const firstKey = this.cache.keys().next().value;
    if (firstKey) {
      this.cache.delete(firstKey);
      logger.debug('Cache eviction', { key: firstKey });
    }
  }

  /**
   * Update hit rate statistic
   * تحديث إحصائية معدل النجاح
   */
  private updateHitRate(): void {
    const total = this.stats.hits + this.stats.misses;
    this.stats.hitRate = total > 0 ? (this.stats.hits / total) * 100 : 0;
  }

  /**
   * Cleanup expired entries periodically
   * تنظيف الإدخالات منتهية الصلاحية بشكل دوري
   */
  private startCleanupInterval(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      let cleanedCount = 0;

      for (const [key, entry] of this.cache.entries()) {
        if (now > entry.expiry) {
          this.cache.delete(key);
          cleanedCount++;
        }
      }

      if (cleanedCount > 0) {
        this.stats.size = this.cache.size;
        logger.debug('Cache cleanup', { cleanedCount, remainingSize: this.cache.size });
      }
    }, 60000); // Run every minute
  }

  /**
   * Stop cleanup interval
   * إيقاف فترة التنظيف
   */
  public stopCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Reset statistics
   * إعادة تعيين الإحصائيات
   */
  public resetStats(): void {
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      size: this.cache.size,
      hitRate: 0,
    };
  }
}

/**
 * Decorator for caching method results
 * Decorator لتخزين نتائج الطرق مؤقتاً
 */
export function Cacheable(ttl?: number, keyGenerator?: (...args: any[]) => string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;
    const cache = CacheService.getInstance();

    descriptor.value = async function (...args: any[]) {
      const cacheKey = keyGenerator
        ? keyGenerator(...args)
        : `${target.constructor.name}.${propertyKey}:${JSON.stringify(args)}`;

      return await cache.getOrSet(cacheKey, () => originalMethod.apply(this, args), ttl);
    };

    return descriptor;
  };
}

export default CacheService;
