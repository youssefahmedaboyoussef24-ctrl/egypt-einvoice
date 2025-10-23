import React, { useState, useEffect, useRef, useCallback } from 'react';
import { debounce } from 'lodash';

interface VirtualScrollProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemHeight: number;
  containerHeight?: number;
  overscan?: number;
  onEndReached?: () => void;
  endReachedThreshold?: number;
  loadingComponent?: React.ReactNode;
  emptyComponent?: React.ReactNode;
}

/**
 * مكون التمرير الافتراضي لتحسين أداء القوائم الطويلة
 */
export function VirtualScroll<T>({
  items,
  renderItem,
  itemHeight,
  containerHeight = 400,
  overscan = 3,
  onEndReached,
  endReachedThreshold = 0.8,
  loadingComponent = null,
  emptyComponent = null,
}: VirtualScrollProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  // حساب العناصر المرئية
  const visibleItemCount = Math.ceil(containerHeight / itemHeight);
  const totalHeight = items.length * itemHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    items.length,
    Math.floor((scrollTop + containerHeight) / itemHeight) + overscan
  );

  // التحقق من وصول المستخدم إلى نهاية القائمة
  const checkEndReached = useCallback(
    debounce(() => {
      if (!containerRef.current || !onEndReached || loadingRef.current) return;

      const { scrollHeight, scrollTop, clientHeight } = containerRef.current;
      const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

      if (scrollPercentage > endReachedThreshold) {
        loadingRef.current = true;
        setIsLoading(true);
        onEndReached();
      }
    }, 100),
    [onEndReached, endReachedThreshold]
  );

  // معالجة التمرير
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop } = event.currentTarget;
    setScrollTop(scrollTop);
    checkEndReached();
  };

  // إعادة تعيين حالة التحميل عند تغيير العناصر
  useEffect(() => {
    loadingRef.current = false;
    setIsLoading(false);
  }, [items]);

  // تنظيف عند إزالة المكون
  useEffect(() => {
    return () => {
      checkEndReached.cancel();
    };
  }, [checkEndReached]);

  if (items.length === 0 && emptyComponent) {
    return <>{emptyComponent}</>;
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        height: containerHeight,
        overflow: 'auto',
        position: 'relative',
      }}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {items.slice(startIndex, endIndex + 1).map((item, index) => (
          <div
            key={startIndex + index}
            style={{
              position: 'absolute',
              top: (startIndex + index) * itemHeight,
              left: 0,
              right: 0,
              height: itemHeight,
            }}
          >
            {renderItem(item, startIndex + index)}
          </div>
        ))}
      </div>
      {isLoading && loadingComponent}
    </div>
  );
}