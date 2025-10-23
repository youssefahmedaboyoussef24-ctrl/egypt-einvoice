import React, { useState } from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { useLicense } from '../context/LicenseContext';
import Button from './Button';
import Input from './Input';
import { ICONS } from '../constants';

interface ActivationModalProps {
  isOpen: boolean;
  onClose: () => void;
  isFromLimit?: boolean;
}

const ActivationModal: React.FC<ActivationModalProps> = ({ isOpen, onClose, isFromLimit = false }) => {
  const { t } = useLocalization();
  const { activateLicense } = useLicense();
  const [licenseKey, setLicenseKey] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleActivate = () => {
    setError('');
    const success = activateLicense(licenseKey);
    if (success) {
      setSuccess(t('activationSuccess'));
      setTimeout(() => {
        handleClose();
      }, 1500);
    } else {
      setError(t('invalidLicenseKey'));
    }
  };

  const handleClose = () => {
    // Reset state before closing
    setLicenseKey('');
    setError('');
    setSuccess('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity">
      <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-xl w-full max-w-md m-4 p-6 border border-border dark:border-dark-border animate-fade-in-up">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">
            {isFromLimit ? t('trialLimitReached') : t('activationTitle')}
          </h2>
          <button onClick={handleClose} className="text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary">
            {ICONS.close}
          </button>
        </div>
        
        {isFromLimit && <p className="text-text-secondary dark:text-dark-text-secondary mb-4">{t('trialLimitMessage')}</p>}

        {success ? (
          <div className="text-center py-4 text-green-600 dark:text-green-400">{success}</div>
        ) : (
          <>
            <div className="space-y-4">
              <Input 
                id="licenseKey"
                label={t('licenseKey')}
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value)}
                icon={ICONS.key}
              />
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>
            <div className="flex justify-end gap-4 mt-6">
              <Button variant="secondary" onClick={handleClose}>
                {t('cancel')}
              </Button>
              <Button variant="primary" onClick={handleActivate} disabled={!licenseKey}>
                {t('activate')}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ActivationModal;