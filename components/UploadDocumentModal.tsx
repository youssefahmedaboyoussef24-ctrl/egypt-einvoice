import React, { useState } from 'react';
import { useLocalization } from '../context/LocalizationContext';
import type { ArchivedDocument } from '../types';
import { DocumentType } from '../src/constants/documentConstants';
import Button from './Button';
import Input from './Input';
import { ICONS } from '../constants';

interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (document: Omit<ArchivedDocument, 'id' | 'archivedDate'>) => void;
}

const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({ isOpen, onClose, onUpload }) => {
  const { t } = useLocalization();
  const [file, setFile] = useState<File | null>(null);
  const [linkedInvoice, setLinkedInvoice] = useState('');
  const [description, setDescription] = useState('');

  const getDocTypeFromFile = (fileName: string): DocumentType => {
      const extension = fileName.split('.').pop()?.toLowerCase();
      if (extension === 'pdf') return DocumentType.PDF;
      if (extension === 'xml') return DocumentType.XML;
      if (extension === 'jpg' || extension === 'jpeg') return DocumentType.JPG;
      return DocumentType.PDF; // Default
  }

  const handleUpload = () => {
    if (file) {
      onUpload({
        name: file.name,
        type: getDocTypeFromFile(file.name),
        linkedInvoice: linkedInvoice,
        size: `${(file.size / 1024).toFixed(1)} KB`,
      });
      // Reset form and close
      setFile(null);
      setLinkedInvoice('');
      setDescription('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity">
      <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-xl w-full max-w-md m-4 p-6 border border-border dark:border-dark-border animate-fade-in-up">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">{t('uploadDocumentTitle')}</h2>
          <button onClick={onClose} className="text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary">
            {ICONS.close}
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label htmlFor="file-upload" className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-1">{t('file')}</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-border dark:border-dark-border border-dashed rounded-md">
                <div className="space-y-1 text-center">
                    <svg className="mx-auto h-12 w-12 text-text-secondary dark:text-dark-text-secondary" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="flex text-sm text-text-secondary dark:text-dark-text-secondary">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-surface dark:bg-dark-surface rounded-md font-medium text-primary hover:text-primary-dark focus-within:outline-none">
                            <span>Upload a file</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                    </div>
                     {file && <p className="text-xs text-text-primary dark:text-dark-text-primary pt-2">{file.name}</p>}
                </div>
            </div>
          </div>
          <Input 
            id="linkedInvoice"
            label={t('linkToInvoice')}
            value={linkedInvoice}
            onChange={(e) => setLinkedInvoice(e.target.value)}
          />
           <div>
              <label htmlFor="description" className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-1">{t('productDescription')}</label>
              <textarea id="description" name="description" rows={3} className="w-full bg-background dark:bg-dark-background border border-border dark:border-dark-border rounded-md py-2 px-3 text-text-primary dark:text-dark-text-primary placeholder-text-secondary dark:placeholder-dark-text-secondary focus:ring-primary focus:border-primary" value={description} onChange={e => setDescription(e.target.value)}></textarea>
           </div>
        </div>
        <div className="flex justify-end gap-4 mt-6">
          <Button variant="secondary" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant="primary" onClick={handleUpload} disabled={!file}>
            {t('upload')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UploadDocumentModal;