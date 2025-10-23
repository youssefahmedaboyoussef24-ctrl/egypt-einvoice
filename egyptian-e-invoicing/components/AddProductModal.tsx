import React, { useState } from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { Product } from '../types';
import Button from './Button';
import Input from './Input';
import { ICONS } from '../constants';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
}

const TAX_OPTIONS = [
    { label: 'taxTypeVat14', value: 0.14 },
    { label: 'taxTypeTable5', value: 0.05 },
    { label: 'taxTypeExempt', value: 0 },
];

const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, onAddProduct }) => {
  const { t } = useLocalization();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [taxRate, setTaxRate] = useState(0.14);

  const handleAdd = () => {
    if (code && name && price > 0) {
      onAddProduct({ code, name, description, price, taxRate });
      // Reset form and close
      setCode('');
      setName('');
      setDescription('');
      setPrice(0);
      setTaxRate(0.14);
      onClose();
    }
  };

  if (!isOpen) return null;

  const selectClasses = "w-full bg-background dark:bg-dark-background border border-border dark:border-dark-border rounded-md py-2 px-3 text-text-primary dark:text-dark-text-primary focus:ring-primary focus:border-primary";
  const textareaClasses = `${selectClasses} resize-none`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity">
      <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-xl w-full max-w-md m-4 p-6 border border-border dark:border-dark-border animate-fade-in-up">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">{t('addProductTitle')}</h2>
          <button onClick={onClose} className="text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary">
            {ICONS.close}
          </button>
        </div>
        <div className="space-y-4">
          <Input 
            id="productCode"
            label={t('productCode')}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <Input 
            id="productName"
            label={t('productName')}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div>
            <label htmlFor="productDescription" className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-1">{t('productDescription')}</label>
            <textarea 
                id="productDescription" 
                rows={3} 
                className={textareaClasses} 
                value={description} 
                onChange={e => setDescription(e.target.value)}
            />
          </div>
          <Input 
            id="productPrice"
            label={t('productPrice')}
            type="number"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
          />
           <div>
            <label htmlFor="productTax" className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-1">{t('itemTax')}</label>
            <select
                id="productTax"
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className={selectClasses}
            >
                {TAX_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{t(opt.label)}</option>
                ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-4 mt-6">
          <Button variant="secondary" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant="primary" onClick={handleAdd}>
            {t('addProduct')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddProductModal;