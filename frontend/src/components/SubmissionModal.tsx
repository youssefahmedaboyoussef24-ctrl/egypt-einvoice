import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  CircularProgress,
  Box,
  Alert,
} from '@mui/material';
import { useLocalization } from '../context/LocalizationContext';
import { useSettings } from '../context/SettingsContext';
import { validateDocument, signDocument, submitDocument } from '../services/api';
import Button from './Button';

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentData: any;
}

type Step = 'validating' | 'signing' | 'sending' | 'done';

const SubmissionModal: React.FC<SubmissionModalProps> = ({ isOpen, onClose, documentData }) => {
  const { t } = useLocalization();
  const { settings } = useSettings();
  const [currentStep, setCurrentStep] = useState<Step>('validating');
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Reset state on open
      setCurrentStep('validating');
      setIsSuccess(null);
      setError(null);
      
      const processSubmission = async () => {
        try {
          // 1. التحقق
          setCurrentStep('validating');
          await validateDocument(documentData);
          
          // 2. التوقيع (إذا كان مطلوباً)
          if (settings.apiVersion === 'v1.0') {
            setCurrentStep('signing');
            await signDocument(documentData);
          }
          
          // 3. الإرسال
          setCurrentStep('sending');
          await submitDocument(documentData);

          // 4. اكتمال العملية
          setIsSuccess(true);
          setCurrentStep('done');
        } catch (err) {
          console.error('Submission error:', err);
          setError(err instanceof Error ? err.message : 'خطأ في عملية التقديم');
          setIsSuccess(false);
          setCurrentStep('done');
        }
      };
      
      processSubmission();
    }
  }, [isOpen, settings.apiVersion, documentData]);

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