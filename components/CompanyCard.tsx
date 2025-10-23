import React from 'react';
import { Company } from '../types';
import Button from './Button';
import { useLocalization } from '../context/LocalizationContext';
import { useResetApplicationState } from '../context/AppState';
import { ICONS } from '../constants';

interface CompanyCardProps {
  company: Company;
  onConnect: (company: Company) => void;
}

const CompanyCard: React.FC<CompanyCardProps> = ({ company, onConnect }) => {
  const { t, language } = useLocalization();

  const handleCompanyConnect = async (company: Company) => {
    try {
      // 1. تنظيف حالة التطبيق الحالية
      const resetState = useResetApplicationState();
      resetState();

      // 2. الاتصال بالشركة الجديدة
      await onConnect(company);

      // 3. تحديث المسار إلى الصفحة الرئيسية للشركة
      window.location.href = '/dashboard';
    } catch (error) {
      console.error('Error connecting to company:', error);
    }
  };

  return (
    <div className="bg-surface dark:bg-dark-surface rounded-lg p-4 border border-border dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4 transition-all hover:border-primary hover:shadow-lg hover:shadow-primary/10">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-background dark:bg-dark-background rounded-full flex items-center justify-center text-primary">
          {ICONS.building}
        </div>
        <div>
          <h3 className="font-bold text-lg text-text-primary dark:text-dark-text-primary">{company.name}</h3>
          <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
            {t('lastLogin')}: {new Date(company.lastLogin).toLocaleDateString(language)}
          </p>
        </div>
      </div>
      <Button onClick={() => onConnect(company)} className="w-full sm:w-auto">
        {t('connect')}
      </Button>
    </div>
  );
};

export default CompanyCard;