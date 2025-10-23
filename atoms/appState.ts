import { atom } from 'jotai';
import { Invoice, Product, Customer, Settings } from '../types';

export const invoicesAtom = atom<Invoice[]>([]);
export const productsAtom = atom<Product[]>([]);
export const customersAtom = atom<Customer[]>([]);
export const settingsAtom = atom<Settings>({
  companyName: '',
  language: 'ar',
  theme: 'light',
  currency: 'EGP'
});