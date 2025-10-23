import React, { useState, useMemo } from 'react';
import { useLocalization } from '../../context/LocalizationContext';
import { ArchivedDocument, DocumentType } from '../../types';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { ICONS } from '../../constants';
import IconButton from '../../components/IconButton';
import UploadDocumentModal from '../../components/UploadDocumentModal';

const MOCK_DOCUMENTS: ArchivedDocument[] = [
    { id: 'DOC-001', name: 'Invoice_INV-001_signed.xml', type: DocumentType.XML, linkedInvoice: 'INV-001', archivedDate: '2023-10-26', size: '12 KB' },
    { id: 'DOC-002', name: 'Contract_Modern_Trade.pdf', type: DocumentType.PDF, linkedInvoice: 'INV-001', archivedDate: '2023-10-26', size: '1.2 MB' },
    { id: 'DOC-003', name: 'Delivery_Receipt_CS002.jpg', type: DocumentType.JPG, linkedInvoice: 'INV-002', archivedDate: '2023-10-25', size: '850 KB' },
    { id: 'DOC-004', name: 'Invoice_INV-002_signed.xml', type: DocumentType.XML, linkedInvoice: 'INV-002', archivedDate: '2023-10-25', size: '15 KB' },
];

const ArchivePage: React.FC = () => {
    const { t, language } = useLocalization();
    const [searchTerm, setSearchTerm] = useState('');
    const [documents, setDocuments] = useState<ArchivedDocument[]>(MOCK_DOCUMENTS);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    const filteredDocs = useMemo(() => {
        return documents.filter(doc =>
            doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doc.linkedInvoice.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [documents, searchTerm]);

    const handleAddDocument = (newDoc: Omit<ArchivedDocument, 'id' | 'archivedDate'>) => {
        const docToAdd: ArchivedDocument = {
            ...newDoc,
            id: `DOC-00${documents.length + 1}`,
            archivedDate: new Date().toISOString(),
        };
        setDocuments(prev => [docToAdd, ...prev]);
    }

    const getDocIcon = (type: DocumentType) => {
        switch (type) {
            case DocumentType.PDF: return ICONS.filePdf;
            case DocumentType.XML: return ICONS.fileXml;
            case DocumentType.JPG: return ICONS.fileJpg;
            default: return null;
        }
    }

    return (
        <>
        <div className="w-full animate-fade-in-up">
            <div className="bg-surface dark:bg-dark-surface p-4 sm:p-6 rounded-lg border border-border dark:border-dark-border">
                {/* Header */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
                    <div className="w-full sm:max-w-xs">
                        <Input
                            id="searchDocuments"
                            label=""
                            icon={ICONS.search}
                            placeholder={t('searchDocuments')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Button icon={ICONS.upload} className="w-full sm:w-auto" onClick={() => setIsUploadModalOpen(true)}>
                        {t('uploadDocument')}
                    </Button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary">
                        <thead className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase bg-background dark:bg-dark-background">
                            <tr>
                                <th scope="col" className="px-6 py-3">{t('documentName')}</th>
                                <th scope="col" className="px-6 py-3">{t('documentType')}</th>
                                <th scope="col" className="px-6 py-3">{t('linkedInvoice')}</th>
                                <th scope="col" className="px-6 py-3">{t('archivedDate')}</th>
                                <th scope="col" className="px-6 py-3">{t('size')}</th>
                                <th scope="col" className="px-6 py-3 text-center">{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDocs.length > 0 ? filteredDocs.map((doc) => (
                                <tr key={doc.id} className="border-b border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-background">
                                    <th scope="row" className="px-6 py-4 font-medium text-text-primary dark:text-dark-text-primary whitespace-nowrap flex items-center gap-2">
                                        {getDocIcon(doc.type)}
                                        {doc.name}
                                    </th>
                                    <td className="px-6 py-4 uppercase">{doc.type}</td>
                                    <td className="px-6 py-4">{doc.linkedInvoice}</td>
                                    <td className="px-6 py-4">{new Date(doc.archivedDate).toLocaleDateString(language)}</td>
                                    <td className="px-6 py-4 font-mono">{doc.size}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <IconButton tooltip={t('view')}>{ICONS.eye}</IconButton>
                                            <IconButton tooltip={t('delete')}>{ICONS.trash}</IconButton>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="text-center py-10">
                                        <p className="font-semibold">{t('noDocumentsFound')}</p>
                                        <p className="text-xs mt-1">{t('uploadYourFirstDocument')}</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        <UploadDocumentModal
            isOpen={isUploadModalOpen}
            onClose={() => setIsUploadModalOpen(false)}
            onUpload={handleAddDocument}
        />
        </>
    );
};

export default ArchivePage;