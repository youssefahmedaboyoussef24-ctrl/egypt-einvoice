import { atom, useSetAtom } from 'jotai';
import { Company } from '../types';

// Atoms للبيانات الأساسية
export const currentCompanyAtom = atom<Company | null>(null);
export const invoicesAtom = atom<any[]>([]);
export const productsAtom = atom<any[]>([]);
export const customersAtom = atom<any[]>([]);

export const useResetApplicationState = () => {
  const setCurrentCompany = useSetAtom(currentCompanyAtom);
  const setInvoices = useSetAtom(invoicesAtom);
  const setProducts = useSetAtom(productsAtom);
  const setCustomers = useSetAtom(customersAtom);

  return () => {
    setCurrentCompany(null);
    setInvoices([]);
    setProducts([]);
    setCustomers([]);
  };
};