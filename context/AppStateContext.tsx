import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useAtom } from 'jotai';
import { invoicesAtom, productsAtom, customersAtom, settingsAtom } from '../atoms/appState';

interface AppStateContextType {
  clearAppState: () => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export const AppStateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [, setInvoices] = useAtom(invoicesAtom);
  const [, setProducts] = useAtom(productsAtom);
  const [, setCustomers] = useAtom(customersAtom);
  const [, setSettings] = useAtom(settingsAtom);

  const clearAppState = () => {
    // تنظيف جميع حالات التطبيق
    setInvoices([]);
    setProducts([]);
    setCustomers([]);
    setSettings({
      companyName: '',
      language: 'ar',
      theme: 'light',
      currency: 'EGP'
    });

    // تنظيف التخزين المحلي
    localStorage.removeItem('invoices');
    localStorage.removeItem('products');
    localStorage.removeItem('customers');
    localStorage.removeItem('appSettings');
  };

  // الاستماع لحدث تغيير قاعدة البيانات
  useEffect(() => {
    const handleDatabaseChange = () => {
      clearAppState();
    };

    // Listen for database change events from the main process
    const api = (window as any).api;
    if (api) {
      api.receive('database-changed', handleDatabaseChange);
      return () => {
        api.removeListener('database-changed', handleDatabaseChange);
      };
    }
    return () => {};
  }, []);

  return (
    <AppStateContext.Provider value={{ clearAppState }}>
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
};