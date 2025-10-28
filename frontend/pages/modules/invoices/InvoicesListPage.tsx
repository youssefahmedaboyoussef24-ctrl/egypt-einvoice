import React, { useState, useMemo } from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import { Invoice, InvoiceStatus } from '../../../types';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import { ICONS } from '../../../constants';
import Badge from '../../../components/Badge';
import IconButton from '../../../components/IconButton';

interface InvoicesListPageProps {
  invoices: Invoice[];
  onAddNew: () => void;
  onEdit: (invoice: Invoice) => void;
  onSend: (invoiceId: string) => void;
  onCheckStatus: (invoiceId: string) => void;
  onBulkUpload: () => void;
}

const InvoicesListPage: React.FC<InvoicesListPageProps> = ({ invoices, onAddNew, onEdit, onSend, onCheckStatus, onBulkUpload }) => {
  const { t, language } = useLocalization();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice =>
      invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [invoices, searchTerm]);

  const getDocumentTypeBadge = (type: string) => {
    switch(type) {
      case 'I':
        return <Badge colorScheme="blue">{t('invoice')}</Badge>;
      case 'C':
        return <Badge colorScheme="green">{t('creditNote')}</Badge>;
      case 'D':
        return <Badge colorScheme="orange">{t('debitNote')}</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const getStatusBadge = (status: InvoiceStatus) => {
    switch(status) {
      case InvoiceStatus.VALID:
        return <Badge colorScheme="green">{t('valid')}</Badge>;
      case InvoiceStatus.SENT:
        return <Badge colorScheme="blue">{t('sent')}</Badge>;
      case InvoiceStatus.DRAFT:
        return <Badge colorScheme="gray">{t('draft')}</Badge>;
      case InvoiceStatus.INVALID:
        return <Badge colorScheme="red">{t('invalid')}</Badge>;
      case InvoiceStatus.CANCELED:
        return <Badge colorScheme="yellow">{t('canceled')}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  }

  const renderActions = (invoice: Invoice) => {
      switch(invoice.status) {
          case InvoiceStatus.DRAFT:
              return (
                  <>
                    <IconButton tooltip={t('send')} onClick={() => onSend(invoice.id)}>{ICONS.send}</IconButton>
                    <IconButton tooltip={t('edit')} onClick={() => onEdit(invoice)}>{ICONS.pencil}</IconButton>
                    <IconButton tooltip={t('preview')} onClick={() => onPreviewPDF(invoice.id)}>{ICONS.eye}</IconButton>
                    <IconButton tooltip={t('delete')} onClick={() => onDelete(invoice.id)}>{ICONS.trash}</IconButton>
                  </>
              );
          case InvoiceStatus.SUBMITTED:
              return (
                  <>
                    <IconButton tooltip={t('checkStatus')} onClick={() => onCheckStatus(invoice.id)}>{ICONS.refresh}</IconButton>
                    <IconButton tooltip={t('downloadPDF')} onClick={() => onDownloadPDF(invoice.id)}>{ICONS.download}</IconButton>
                    <IconButton tooltip={t('preview')} onClick={() => onPreviewPDF(invoice.id)}>{ICONS.eye}</IconButton>
                  </>
              );
          case InvoiceStatus.VALID:
              return (
                  <>
                    <IconButton tooltip={t('downloadPDF')} onClick={() => onDownloadPDF(invoice.id)}>{ICONS.download}</IconButton>
                    <IconButton tooltip={t('preview')} onClick={() => onPreviewPDF(invoice.id)}>{ICONS.eye}</IconButton>
                    <IconButton tooltip={t('print')} onClick={() => onPrint(invoice.id)}>{ICONS.print}</IconButton>
                    {invoice.documentType === 'I' && (
                      <IconButton tooltip={t('createCreditNote')} onClick={() => onCreateCreditNote(invoice.id)}>{ICONS.creditNote}</IconButton>
                    )}
                  </>
              );
          case InvoiceStatus.SENT:
          case InvoiceStatus.VALID:
          case InvoiceStatus.INVALID:
              return (
                  <>
                     <IconButton tooltip={t('checkStatus')} onClick={() => onCheckStatus(invoice.id)}>{ICONS.refresh}</IconButton>
                     <IconButton tooltip={t('view')}>{ICONS.eye}</IconButton>
                  </>
              );
          default:
              return <IconButton tooltip={t('view')}>{ICONS.eye}</IconButton>
      }
  }

  return (
    <div className="w-full animate-fade-in-up">
        <div className="bg-surface dark:bg-dark-surface p-4 sm:p-6 rounded-lg border border-border dark:border-dark-border">
          {/* Header */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
            <div className="w-full sm:max-w-xs">
               <Input
                  id="searchInvoices"
                  label=""
                  icon={ICONS.search}
                  placeholder={t('searchInvoices')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button icon={ICONS.uploadCloud} variant="secondary" className="w-full sm:w-auto" onClick={onBulkUpload}>
                {t('bulkUpload')}
              </Button>
              <Button icon={ICONS.add} className="w-full sm:w-auto" onClick={onAddNew}>
                {t('newInvoice')}
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary">
              <thead className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase bg-background dark:bg-dark-background">
                <tr>
                  <th scope="col" className="px-6 py-3">{t('internalId')}</th>
                  <th scope="col" className="px-6 py-3">{t('customer')}</th>
                  <th scope="col" className="px-6 py-3">{t('receiver.taxId')}</th>
                  <th scope="col" className="px-6 py-3">{t('issueDate')}</th>
                  <th scope="col" className="px-6 py-3">{t('submissionId')}</th>
                  <th scope="col" className="px-6 py-3">{t('documentType')}</th>
                  <th scope="col" className="px-6 py-3">{t('total')}</th>
                  <th scope="col" className="px-6 py-3">{t('totalTaxes')}</th>
                  <th scope="col" className="px-6 py-3">{t('status')}</th>
                  <th scope="col" className="px-6 py-3 text-center">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length > 0 ? filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-background">
                    <td className="px-6 py-4 font-mono">
                      {invoice.internalID}
                    </td>
                    <td className="px-6 py-4">
                      {invoice.receiver.name}
                    </td>
                    <td className="px-6 py-4 font-mono">
                      {invoice.receiver.id}
                    </td>
                    <td className="px-6 py-4">
                      {new Date(invoice.dateTimeIssued).toLocaleString(language)}
                    </td>
                    <td className="px-6 py-4 font-mono">
                      {invoice.submissionId || '-'}
                    </td>
                    <td className="px-6 py-4">
                      {getDocumentTypeBadge(invoice.documentType)}
                    </td>
                    <td className="px-6 py-4 font-mono">
                      {invoice.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 font-mono">
                      {invoice.taxTotals.reduce((sum, tax) => sum + tax.amount, 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(invoice.status)}
                    </td>
                    <td className="px-6 py-4 text-center">
                       <div className="flex items-center justify-center gap-2">
                          {renderActions(invoice)}
                       </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="text-center py-10">
                      <p className="font-semibold">{t('noInvoicesFound')}</p>
                      <p className="text-xs mt-1">{t('createYourFirstInvoice')}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
    </div>
  );
};

export default InvoicesListPage;