import React, { useState } from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { Company } from '../types';
import Button from './Button';
import Input from './Input';
import { ICONS } from '../constants';

interface CreateCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (company: Omit<Company, 'id' | 'lastLogin'>) => void;
}

const CreateCompanyModal: React.FC<CreateCompanyModalProps> = ({ isOpen, onClose, onCreate }) => {
  const { t } = useLocalization();
  const [companyNameEn, setCompanyNameEn] = useState('');
  const [companyNameAr, setCompanyNameAr] = useState('');
  const [dbName, setDbName] = useState('');

  const handleCreate = () => {
    if (companyNameEn && companyNameAr && dbName) {
      onCreate({
        name: companyNameEn,
        logoUrl: '', // Placeholder
      });
      // Reset form and close
      setCompanyNameEn('');
      setCompanyNameAr('');
      setDbName('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity">
      <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-xl w-full max-w-md m-4 p-6 border border-border dark:border-dark-border animate-fade-in-up">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">{t('createCompanyTitle')}</h2>
          <button onClick={onClose} className="text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary">
            {ICONS.close}
          </button>
        </div>
        <div className="space-y-4">
          <Input 
            id="companyNameEn"
            label={t('companyName')}
            value={companyNameEn}
            onChange={(e) => setCompanyNameEn(e.target.value)}
          />
          <Input 
            id="companyNameAr"
            label={t('companyNameAr')}
            value={companyNameAr}
            onChange={(e) => setCompanyNameAr(e.target.value)}
          />
          <Input 
            id="dbName"
            label={t('databaseName')}
            value={dbName}
            onChange={(e) => setDbName(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
          />
           <p className="text-xs text-text-secondary dark:text-dark-text-secondary px-1">{t('databaseHint')}</p>
        </div>
        <div className="flex justify-end gap-4 mt-6">
          <Button variant="secondary" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            {t('create')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreateCompanyModal;