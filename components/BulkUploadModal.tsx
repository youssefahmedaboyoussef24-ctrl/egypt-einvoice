import React, { useState } from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { ICONS } from '../constants';
import Button from './Button';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type UploadTab = 'invoices' | 'receipts';

const BulkUploadModal: React.FC<BulkUploadModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLocalization();
  const [activeTab, setActiveTab] = useState<UploadTab>('invoices');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [summary, setSummary] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setIsProcessing(true);
      setSummary('');
      
      try {
        const response = await window.electron.invoke('bulk-import-invoices', selectedFile.path);
        
        if (response.success) {
          const { valid, errors } = response.data;
          setSummary(
            t('bulkUploadSummary', {
              validCount: valid.length,
              errorCount: errors.length,
              type: activeTab === 'invoices' ? t('invoice') : t('receipt')
            })
          );
        } else {
          setSummary(t('errors.uploadFailed'));
        }
      } catch (error) {
        console.error('Bulk upload error:', error);
        setSummary(t('errors.unexpectedError'));
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleClose = () => {
    setFile(null);
    setSummary('');
    setIsProcessing(false);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-xl w-full max-w-xl m-4 p-6 border border-border dark:border-dark-border">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">{t('bulkUploadTitle')}</h2>
          <button onClick={handleClose} className="text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary">
            {ICONS.close}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border dark:border-dark-border mb-4">
            <button
                onClick={() => setActiveTab('invoices')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'invoices' ? 'border-b-2 border-primary text-primary' : 'text-text-secondary dark:text-dark-text-secondary'}`}
            >{t('uploadInvoices')}</button>
            <button
                onClick={() => setActiveTab('receipts')}
                className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'receipts' ? 'border-b-2 border-primary text-primary' : 'text-text-secondary dark:text-dark-text-secondary'}`}
            >{t('uploadReceipts')}</button>
        </div>
        
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            {/* Left Side: Upload */}
            <div>
                {/* Dropzone */}
                <div className="border-2 border-dashed border-border dark:border-dark-border rounded-lg p-10 text-center bg-background dark:bg-dark-background cursor-pointer hover:border-primary transition-colors h-full flex flex-col justify-center">
                    <input type="file" className="hidden" id="bulk-upload-input" accept=".xlsx, .xls" onChange={handleFileChange} />
                    <label htmlFor="bulk-upload-input" className="cursor-pointer">
                        <div className="flex flex-col items-center text-text-secondary dark:text-dark-text-secondary">
                            {ICONS.uploadCloud}
                            <p className="mt-2 text-sm">{t('dropzoneText')}</p>
                            <p className="text-xs">Excel (.xlsx, .xls)</p>
                        </div>
                    </label>
                </div>
            </div>
            {/* Right Side: Template Download */}
            <div className="bg-background dark:bg-dark-background p-4 rounded-lg border border-border dark:border-dark-border">
                <h3 className="font-semibold text-text-primary dark:text-dark-text-primary mb-2">{t('downloadTemplate')}</h3>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-4">{t('downloadTemplateHint')}</p>
                <div className="space-y-3">
                    <a href="/templates/invoices_template.xlsx" download className="flex items-center gap-2 text-primary hover:underline">
                       {ICONS.download}
                       <span>{t('invoiceTemplate')}</span>
                    </a>
                     <a href="/templates/receipts_template.xlsx" download className="flex items-center gap-2 text-primary hover:underline">
                       {ICONS.download}
                       <span>{t('receiptTemplate')}</span>
                    </a>
                </div>
            </div>
        </div>


        {summary && (
            <div className="mt-4 p-3 bg-background dark:bg-dark-background rounded-md text-center text-green-500 dark:text-green-400 text-sm border border-border dark:border-dark-border">
                {summary}
            </div>
        )}

        <div className="flex justify-end gap-4 mt-6">
          <Button variant="secondary" onClick={handleClose} disabled={isProcessing}>
            {t('cancel')}
          </Button>
          <Button 
            variant="primary" 
            disabled={!file || isProcessing}
            onClick={async () => {
              if (!file) return;
              setIsProcessing(true);
              
              try {
                const response = await window.electron.invoke('process-bulk-invoices', file.path);
                if (response.success) {
                  handleClose();
                } else {
                  setSummary(t('errors.processingFailed'));
                }
              } catch (error) {
                console.error('Processing error:', error);
                setSummary(t('errors.unexpectedError'));
              } finally {
                setIsProcessing(false);
              }
            }}
          >
            {isProcessing ? t('processing') : t('processAndSend')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BulkUploadModal;