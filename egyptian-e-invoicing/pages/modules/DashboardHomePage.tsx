import React from 'react';
import { useLocalization } from '../../context/LocalizationContext';

const DashboardHomePage: React.FC = () => {
  const { t } = useLocalization();
  return (
    <div className="w-full animate-fade-in-up">
      <div className="bg-surface p-6 rounded-lg border border-border min-h-[300px] flex items-center justify-center">
        <p className="text-text-secondary text-lg">{t('mainContentPlaceholder')}</p>
      </div>
    </div>
  );
};

export default DashboardHomePage;
