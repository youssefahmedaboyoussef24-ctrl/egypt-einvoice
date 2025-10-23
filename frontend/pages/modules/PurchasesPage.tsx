import React, { useState } from 'react';
import { useLocalization } from '../../context/LocalizationContext';
import { PurchaseInvoice, InvoiceStatus } from '../../types';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import IconButton from '../../components/IconButton';
import { ICONS } from '../../constants';

const MOCK_PURCHASE_INVOICES: PurchaseInvoice[] = [
  { id: 'PUR-001', supplierName: 'Egyptian Steel', issueDate: '2023-10-25', totalAmount: 120000.00, status: InvoiceStatus.VALID },
  { id: 'PUR-002', supplierName: 'Nile Paper Company', issueDate: '2023-10-24', totalAmount: 35000.50, status: InvoiceStatus.VALID },
  { id: 'PUR-003', supplierName: 'Suez Canal Containers', issueDate: '2023-10-22', totalAmount: 8500.00, status: InvoiceStatus.VALID },
];

const PurchasesPage: React.FC = () => {
    const { t, language } = useLocalization();
    const [startDate, setStartDate] = useState(new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [invoices, setInvoices] = useState<PurchaseInvoice[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    
    // Helper to call backend API via exposed electron preload
    const callBackend = async (route: string, method = 'GET', body?: any) => {
        const w = window as any;
        if (w.electron && w.electron.invokeMain) {
            return await w.electron.invokeMain('api', { route, method, body });
        } else {
            return null;
        }
    };

    const handleFetchInvoices = async () => {
        setIsLoading(true);
        setHasSearched(true);
        setInvoices([]);
        try {
            // Pass date filters to backend (GET with query params)
            const params = `?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`;
            const result = await callBackend(`/eta/invoices${params}`, 'GET');
            if (result && result.success && Array.isArray(result.data)) {
                setInvoices(result.data);
            } else {
                setInvoices([]);
            }
        } catch (e) {
            setInvoices([]);
        }
        setIsLoading(false);
    };

    const getStatusBadge = (status: InvoiceStatus) => {
        switch(status) {
            case InvoiceStatus.VALID:
                return <Badge colorScheme="green">{t('valid')}</Badge>;
            case InvoiceStatus.INVALID:
                return <Badge colorScheme="red">{t('invalid')}</Badge>;
            case InvoiceStatus.CANCELED:
                return <Badge colorScheme="yellow">{t('canceled')}</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    return (
        <div className="w-full animate-fade-in-up space-y-6">
            <div className="bg-surface dark:bg-dark-surface p-4 sm:p-6 rounded-lg border border-border dark:border-dark-border">
                <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-2">{t('purchasesModuleTitle')}</h3>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-6">{t('purchasesModuleDesc')}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                    <Input
                        id="startDate"
                        label={t('fetchFromDate')}
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                    <Input
                        id="endDate"
                        label={t('fetchToDate')}
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                    <Button onClick={handleFetchInvoices} disabled={isLoading} className="w-full sm:w-auto">
                        {isLoading ? t('fetchingInvoices') : t('fetchInvoices')}
                    </Button>
                </div>
            </div>

            {hasSearched && (
                <div className="bg-surface dark:bg-dark-surface p-4 sm:p-6 rounded-lg border border-border dark:border-dark-border">
                    {isLoading ? (
                        <div className="text-center py-10 text-text-secondary dark:text-dark-text-secondary">{t('fetchingInvoices')}</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary">
                                <thead className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase bg-background dark:bg-dark-background">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">{t('supplier')}</th>
                                        <th scope="col" className="px-6 py-3">{t('issueDate')}</th>
                                        <th scope="col" className="px-6 py-3 text-right rtl:text-left">{t('total')}</th>
                                        <th scope="col" className="px-6 py-3">{t('status')}</th>
                                        <th scope="col" className="px-6 py-3 text-center">{t('actions')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoices.length > 0 ? invoices.map((invoice) => (
                                        <tr key={invoice.id} className="border-b border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-background">
                                            <th scope="row" className="px-6 py-4 font-medium text-text-primary dark:text-dark-text-primary whitespace-nowrap">
                                                {invoice.supplierName}
                                            </th>
                                            <td className="px-6 py-4">
                                                {new Date(invoice.issueDate).toLocaleDateString(language)}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-right rtl:text-left">
                                                {invoice.totalAmount.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(invoice.status)}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <IconButton tooltip={t('view')}>{ICONS.eye}</IconButton>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={5} className="text-center py-10">
                                                <p className="font-semibold">{t('noPurchaseInvoicesFound')}</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PurchasesPage;