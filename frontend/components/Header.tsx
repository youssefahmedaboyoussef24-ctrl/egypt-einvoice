import React from 'react';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';
import { useLocalization } from '../context/LocalizationContext';

const Header: React.FC = () => {
  const { t } = useLocalization();

  return (
    <header className="flex justify-between items-center p-4 border-b border-border dark:border-dark-border">
      <h1 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">{t('launcherTitle')}</h1>
      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <ThemeSwitcher />
      </div>
    </header>
  );
};

export default Header;