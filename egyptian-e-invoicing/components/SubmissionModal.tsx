import React, { useState, useEffect } from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { useSettings } from '../context/SettingsContext';
import { ICONS } from '../constants';
import Button from './Button';

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Step = 'validating' | 'signing' | 'sending' | 'done';

const SubmissionModal: React.FC<SubmissionModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLocalization();
  const { settings } = useSettings();
  const [currentStep, setCurrentStep] = useState<Step>('validating');
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Reset state on open
      setCurrentStep('validating');
      setIsSuccess(null);
      
      const processSubmission = async () => {
        // 1. Validation
        await new Promise(res => setTimeout(res, 1000));
        
        // 2. Signing (conditional)
        if (settings.apiVersion === 'v1.0') {
          setCurrentStep('signing');
          await new Promise(res => setTimeout(res, 1500));
        }
        
        // 3. Sending
        setCurrentStep('sending');
        await new Promise(res => setTimeout(res, 2000));

        // 4. Done (mock success)
        setIsSuccess(true);
        setCurrentStep('done');
      };
      
      processSubmission();
    }
  }, [isOpen, settings.apiVersion]);

  if (!isOpen) return null;

  const steps = [
    { id: 'validating', text: t('validatingData') },
    ...(settings.apiVersion === 'v1.0' ? [{ id: 'signing', text: t('checkingToken') }] : []),
    { id: 'sending', text: t('sendingToETA') },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === currentStep);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-xl w-full max-w-sm m-4 p-6 border border-border dark:border-dark-border">
        <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary mb-6 text-center">{t('sendingInvoice')}</h2>
        
        {currentStep !== 'done' ? (
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${index < currentStepIndex ? 'bg-green-500' : index === currentStepIndex ? 'bg-primary animate-pulse' : 'bg-border dark:bg-dark-border'}`}>
                  {index < currentStepIndex && <span className="text-white">✓</span>}
                </div>
                <p className={`${index <= currentStepIndex ? 'text-text-primary dark:text-dark-text-primary' : 'text-text-secondary dark:text-dark-text-secondary'}`}>{step.text}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center">
            <p className={`text-lg font-semibold ${isSuccess ? 'text-green-500 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
              {isSuccess ? t('submissionSuccess') : t('submissionError')}
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Button onClick={onClose} disabled={currentStep !== 'done'}>
            {t('close')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SubmissionModal;