import React, { useState } from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import { useSettings } from '../../../context/SettingsContext';
import { useLicense } from '../../../context/LicenseContext';
import { Invoice } from '../../../types';
import { InvoiceStatusEnum } from '../../../src/constants/invoiceConstants';
import InvoicesListPage from './InvoicesListPage';
import InvoiceEditorPage from './InvoiceEditorPage';
import SubmissionModal from '../../../components/SubmissionModal';
import BulkUploadModal from '../../../components/BulkUploadModal';

const MOCK_INVOICES: Invoice[] = [];

interface InvoicesContainerPageProps {
    onRequireActivation: () => void;
}

const InvoicesContainerPage: React.FC<InvoicesContainerPageProps> = ({ onRequireActivation }) => {
    const { t } = useLocalization();
    const { isAuthenticated } = useSettings();
    const { canCreateInvoice, incrementInvoiceCount } = useLicense();
    const [view, setView] = useState<'list' | 'editor'>('list');
    const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES);
    const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isBulkUploading, setIsBulkUploading] = useState(false);

    const handleAddNew = () => {
        setEditingInvoice(null);
        setView('editor');
    };
    
    const handleEdit = (invoice: Invoice) => {
        setEditingInvoice(invoice);
        setView('editor');
    }

    const handleCancel = () => {
        setEditingInvoice(null);
        setView('list');
    };

    const handleSaveAsDraft = (invoiceData: Omit<Invoice, 'id' | 'totalAmount' | 'status'>) => {
        const totalAmount = invoiceData.lineItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice) * (1 + item.taxRate), 0);

        const newInvoice: Invoice = {
            ...invoiceData,
            id: `INV-${(invoices.length + 1).toString().padStart(3, '0')}`,
            totalAmount,
            status: InvoiceStatusEnum.DRAFT,
        };

        setInvoices(prev => [newInvoice, ...prev]);
        setView('list');
    }

    const handleSaveAndSend = (invoiceData: Omit<Invoice, 'id' | 'totalAmount' | 'status'>) => {
        if (!canCreateInvoice()) {
            onRequireActivation();
            return;
        }

        handleSaveAsDraft(invoiceData);
        // We save it as draft first, then trigger the send flow for the newly created invoice.
        // In a real app, you might get the new ID back from an API.
        const newId = `INV-${(invoices.length + 1).toString().padStart(3, '0')}`;
        handleSend(newId);
    }
    
    const handleSend = (invoiceId: string) => {
        if (!isAuthenticated) {
            alert(t('authRequiredError'));
            return;
        }
        if (!canCreateInvoice()) {
            onRequireActivation();
            return;
        }

        console.log(`Sending invoice ${invoiceId}...`);
        setIsSubmitting(true); // Open the submission modal
        
        // After modal closes, update status
        setTimeout(() => {
            setInvoices(prev => prev.map(inv => inv.id === invoiceId ? {...inv, status: InvoiceStatusEnum.SENT} : inv));
            incrementInvoiceCount();
        }, 4000); // Mock delay for submission
    };
    
    const handleCheckStatus = async (invoiceId: string) => {
        if (!isAuthenticated) {
            alert(t('authRequiredError'));
            return;
        }
        console.log(`Checking status for invoice ${invoiceId}...`);
        // Mock API call and random status update
        await new Promise(res => setTimeout(res, 1000));
        setInvoices(prev => prev.map(inv => {
            if (inv.id === invoiceId) {
                const newStatus = Math.random() > 0.5 ? InvoiceStatusEnum.VALID : InvoiceStatusEnum.INVALID;
                return {...inv, status: newStatus};
            }
            return inv;
        }));
    }

    if (view === 'editor') {
        return <InvoiceEditorPage 
                    invoice={editingInvoice} 
                    onSaveAsDraft={handleSaveAsDraft} 
                    onSaveAndSend={handleSaveAndSend}
                    onCancel={handleCancel} 
                />;
    }

    return (
        <>
            <InvoicesListPage 
                invoices={invoices} 
                onAddNew={handleAddNew} 
                onEdit={handleEdit}
                onSend={handleSend}
                onCheckStatus={handleCheckStatus}
                onBulkUpload={() => setIsBulkUploading(true)}
            />
            <SubmissionModal 
                isOpen={isSubmitting} 
                onClose={() => setIsSubmitting(false)} 
            />
            <BulkUploadModal
                isOpen={isBulkUploading}
                onClose={() => setIsBulkUploading(false)}
            />
        </>
    );
};

export default InvoicesContainerPage;
