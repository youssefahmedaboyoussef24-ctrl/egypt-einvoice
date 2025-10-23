import { useEffect, useRef } from 'react';
import { debounce } from 'lodash';

interface UseLazyLoadOptions {
  threshold?: number;
  rootMargin?: string;
  enabled?: boolean;
}

/**
 * Hook للتحميل المتأخر للصور والمكونات
 */
export function useLazyLoad(onIntersect: () => void, options: UseLazyLoadOptions = {}) {
  const {
    threshold = 0.1,
    rootMargin = '50px',
    enabled = true,
  } = options;

  const elementRef = useRef<HTMLElement | null>(null);
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const debouncedOnIntersect = debounce(onIntersect, 100);

    observer.current = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          debouncedOnIntersect();
          
          // إلغاء المراقبة بعد التحميل
          if (elementRef.current && observer.current) {
            observer.current.unobserve(elementRef.current);
          }
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
      debouncedOnIntersect.cancel();
    };
  }, [enabled, onIntersect, rootMargin, threshold]);

  useEffect(() => {
    if (elementRef.current && observer.current) {
      observer.current.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current && observer.current) {
        observer.current.unobserve(elementRef.current);
      }
    };
  }, [elementRef.current]);

  return elementRef;
}

/**
 * Hook للتحميل المتأخر للصور
 */
export function useLazyImage(src: string, options: UseLazyLoadOptions = {}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const elementRef = useLazyLoad(
    () => {
      if (imgRef.current) {
        imgRef.current.src = src;
      }
    },
    options
  );

  const handleLoad = () => {
    setLoaded(true);
  };

  useEffect(() => {
    if (imgRef.current) {
      imgRef.current.addEventListener('load', handleLoad);
    }

    return () => {
      if (imgRef.current) {
        imgRef.current.removeEventListener('load', handleLoad);
      }
    };
  }, []);

  return { elementRef, imgRef, loaded };
}