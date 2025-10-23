import React from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { useLicense, TRIAL_LIMIT } from '../context/LicenseContext';
import Button from './Button';

interface TrialBannerProps {
  onActivate: () => void;
}

const TrialBanner: React.FC<TrialBannerProps> = ({ onActivate }) => {
  const { t } = useLocalization();
  const { license } = useLicense();
  
  if (license.status !== 'trial') {
    return null;
  }

  const used = license.invoiceCount;
  const text = t('trialBannerText').replace('{used}', used.toString()).replace('{limit}', TRIAL_LIMIT.toString());

  return (
    <div className="bg-yellow-400/20 border-b border-yellow-400/30 text-yellow-800 dark:bg-yellow-900/50 dark:border-yellow-700/50 dark:text-yellow-200 px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm">
      <div className="flex-grow text-center sm:text-left">
        <span className="font-bold">{t('trialBannerTitle')}:</span> {text}
      </div>
      <Button 
        onClick={onActivate}
        className="bg-secondary text-gray-900 hover:bg-yellow-400 !px-3 !py-1 text-xs sm:text-sm w-full sm:w-auto"
      >
        {t('activateNow')}
      </Button>
    </div>
  );
};

export default TrialBanner;