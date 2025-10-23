import { useState, useEffect, useCallback } from 'react';

export interface DeviceInfo {
  type: 'desktop' | 'tablet' | 'mobile';
  orientation: 'portrait' | 'landscape';
  online: boolean;
  touchEnabled: boolean;
  screenWidth: number;
  screenHeight: number;
  pixelRatio: number;
  darkMode: boolean;
}

export function useDeviceDetection() {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    type: 'desktop',
    orientation: 'landscape',
    online: true,
    touchEnabled: false,
    screenWidth: window.innerWidth,
    screenHeight: window.innerHeight,
    pixelRatio: window.devicePixelRatio,
    darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
  });

  // تحديد نوع الجهاز
  const detectDeviceType = useCallback(() => {
    const width = window.innerWidth;
    if (width < 768) {
      return 'mobile';
    } else if (width < 1024) {
      return 'tablet';
    }
    return 'desktop';
  }, []);

  // تحديد اتجاه الشاشة
  const detectOrientation = useCallback(() => {
    return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
  }, []);

  // تحديث معلومات الجهاز
  const updateDeviceInfo = useCallback(() => {
    setDeviceInfo({
      type: detectDeviceType(),
      orientation: detectOrientation(),
      online: navigator.onLine,
      touchEnabled: ('ontouchstart' in window),
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
      pixelRatio: window.devicePixelRatio,
      darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
    });
  }, [detectDeviceType, detectOrientation]);

  // مراقبة تغييرات حجم النافذة
  useEffect(() => {
    const handleResize = () => {
      updateDeviceInfo();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [updateDeviceInfo]);

  // مراقبة حالة الاتصال
  useEffect(() => {
    const handleOnlineStatus = () => {
      updateDeviceInfo();
    };

    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);

    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, [updateDeviceInfo]);

  // مراقبة تغيير السمة
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleColorSchemeChange = () => {
      updateDeviceInfo();
    };

    mediaQuery.addListener(handleColorSchemeChange);
    return () => mediaQuery.removeListener(handleColorSchemeChange);
  }, [updateDeviceInfo]);

  return deviceInfo;
}