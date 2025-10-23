import { useCallback, useEffect, useState } from 'react';

interface UseInfiniteScrollOptions {
  initialPage?: number;
  pageSize?: number;
  threshold?: number;
  delay?: number;
}

/**
 * Hook للتحميل اللانهائي
 */
export function useInfiniteScroll<T>(
  fetchData: (page: number, pageSize: number) => Promise<{ data: T[]; hasMore: boolean }>,
  options: UseInfiniteScrollOptions = {}
) {
  const {
    initialPage = 1,
    pageSize = 20,
    threshold = 0.8,
    delay = 500,
  } = options;

  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [containerRef, setContainerRef] = useState<HTMLElement | null>(null);

  // التحميل المبدئي
  useEffect(() => {
    loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // مراقبة التمرير
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && hasMore && !loading) {
          timeoutId = setTimeout(() => {
            setPage((prev) => prev + 1);
          }, delay);
        }
      },
      {
        threshold,
      }
    );

    const currentContainer = containerRef;
    if (currentContainer) {
      observer.observe(currentContainer);
    }

    return () => {
      if (currentContainer) {
        observer.unobserve(currentContainer);
      }
      clearTimeout(timeoutId);
    };
  }, [containerRef, hasMore, loading, threshold, delay]);

  // تحميل المزيد من البيانات
  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    setError(null);

    try {
      const result = await fetchData(page, pageSize);
      setItems((prev) => [...prev, ...result.data]);
      setHasMore(result.hasMore);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [fetchData, hasMore, loading, page, pageSize]);

  // إعادة تعيين القائمة
  const reset = useCallback(() => {
    setItems([]);
    setPage(initialPage);
    setHasMore(true);
    setError(null);
  }, [initialPage]);

  // تحديث عنصر
  const updateItem = useCallback((index: number, newData: Partial<T>) => {
    setItems((prev) => {
      const newItems = [...prev];
      newItems[index] = { ...newItems[index], ...newData };
      return newItems;
    });
  }, []);

  // حذف عنصر
  const removeItem = useCallback((index: number) => {
    setItems((prev) => {
      const newItems = [...prev];
      newItems.splice(index, 1);
      return newItems;
    });
  }, []);

  // إضافة عنصر
  const addItem = useCallback((item: T, index?: number) => {
    setItems((prev) => {
      const newItems = [...prev];
      if (typeof index === 'number') {
        newItems.splice(index, 0, item);
      } else {
        newItems.unshift(item);
      }
      return newItems;
    });
  }, []);

  return {
    items,
    loading,
    error,
    hasMore,
    setContainerRef,
    reset,
    updateItem,
    removeItem,
    addItem,
  };
}