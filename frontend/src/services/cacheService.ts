import { BehaviorSubject, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, shareReplay } from 'rxjs/operators';
import { LRUCache } from 'lru-cache';

interface CacheOptions {
  maxSize?: number;
  maxAge?: number;
  updateAgeOnGet?: boolean;
}

interface CacheStats {
  hits: number;
  misses: number;
  totalLoads: number;
  cacheSize: number;
}

/**
 * خدمة التخزين المؤقت مع دعم التحميل التدريجي
 */
export class CacheService<T> {
  private cache: LRUCache<string, T>;
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    totalLoads: 0,
    cacheSize: 0,
  };
  private loading$ = new BehaviorSubject<boolean>(false);

  constructor(
    private fetchFn: (key: string) => Promise<T>,
    options: CacheOptions = {}
  ) {
    this.cache = new LRUCache<string, T>({
      max: options.maxSize || 1000,
      ttl: options.maxAge || 1000 * 60 * 15, // 15 دقيقة افتراضياً
      updateAgeOnGet: options.updateAgeOnGet ?? true,
    });
  }

  /**
   * الحصول على عنصر من التخزين المؤقت
   */
  async get(key: string): Promise<T> {
    // التحقق من وجود العنصر في التخزين المؤقت
    const cachedValue = this.cache.get(key);
    if (cachedValue !== undefined) {
      this.stats.hits++;
      return cachedValue;
    }

    // تحميل العنصر إذا لم يكن موجوداً
    this.stats.misses++;
    this.loading$.next(true);
    try {
      const value = await this.fetchFn(key);
      this.cache.set(key, value);
      this.stats.totalLoads++;
      this.stats.cacheSize = this.cache.size;
      return value;
    } finally {
      this.loading$.next(false);
    }
  }

  /**
   * الحصول على حالة التحميل
   */
  isLoading(): Observable<boolean> {
    return this.loading$.pipe(
      debounceTime(100),
      distinctUntilChanged(),
      shareReplay(1)
    );
  }

  /**
   * الحصول على إحصائيات التخزين المؤقت
   */
  getStats(): CacheStats {
    return { ...this.stats };
  }

  /**
   * مسح عنصر من التخزين المؤقت
   */
  invalidate(key: string): void {
    this.cache.delete(key);
  }

  /**
   * مسح كل العناصر من التخزين المؤقت
   */
  clear(): void {
    this.cache.clear();
    this.stats = {
      hits: 0,
      misses: 0,
      totalLoads: 0,
      cacheSize: 0,
    };
  }
}