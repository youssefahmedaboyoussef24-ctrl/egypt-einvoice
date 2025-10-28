import { lazy, Suspense } from 'react';
import { CircularProgress } from '@mui/material';

/**
 * دالة مساعدة لتحميل المكونات بشكل متأخر
 */
export function lazyLoad(
  importPromise: () => Promise<{ default: React.ComponentType<any> }>,
  fallback: React.ReactNode = React.createElement(CircularProgress)
) {
  const LazyComponent = lazy(importPromise);

  return (props: any) => {
    return React.createElement(
      Suspense,
      { fallback },
      React.createElement(LazyComponent, props)
    );
  };
}

// تعريف مكونات الصفحات بشكل متأخر
export const HomePage = lazyLoad(() => import('../pages/HomePage'));
export const SearchPage = lazyLoad(() => import('../pages/SearchPage'));
export const InvoicesPage = lazyLoad(() => import('../pages/InvoicesPage'));
export const ReportsPage = lazyLoad(() => import('../pages/ReportsPage'));
export const SettingsPage = lazyLoad(() => import('../pages/SettingsPage'));