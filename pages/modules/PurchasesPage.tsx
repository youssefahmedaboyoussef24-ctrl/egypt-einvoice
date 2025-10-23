import React, { useState, useEffect } from 'react';
import { useLocalization } from '../../context/LocalizationContext';
import { ETAInvoice, ETAInvoicesResponse, ETAInvoiceFilterParams, ETAInvoiceStatus, ETADocumentType } from '../../types/eta';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import IconButton from '../../components/IconButton';
import { ICONS } from '../../constants';
import axios from 'axios';

const PurchasesPage: React.FC = () => {
    const { t, language } = useLocalization();
    
    // حالة الصفحة
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // حالة البحث والفلترة
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState(
        new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split("T")[0]
    );
    const [endDate, setEndDate] = useState(
        new Date().toISOString().split("T")[0]
    );
    
    // حالة الفلترة
    const [filters, setFilters] = useState<ETAInvoiceFilterParams>({
        startDate,
        endDate,
        page: 1,
        pageSize: 50
    });

    // حالة البيانات
    const [invoices, setInvoices] = useState<ETAInvoice[]>([]);
    const [metadata, setMetadata] = useState<ETAInvoicesResponse['metadata']>({
        totalCount: 0,
        pageSize: 50,
        currentPage: 1,
        totalPages: 0
    });

    // حالة تحديد الفواتير
    const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
    const [filteredInvoices, setFilteredInvoices] = useState<ETAInvoice[]>([]);

    // التعامل مع تغيير التواريخ
    const handleDateChange = () => {
        setFilters(prev => ({
            ...prev,
            startDate,
            endDate
        }));
    };

    // دالة للحصول على شارة الحالة
    const getStatusBadge = (status: ETAInvoiceStatus) => {
        switch (status) {
            case 'Valid':
                return <Badge variant="success">{t('invoice.status.valid')}</Badge>;
            case 'Invalid':
                return <Badge variant="error">{t('invoice.status.invalid')}</Badge>;
            case 'Submitted':
                return <Badge variant="warning">{t('invoice.status.submitted')}</Badge>;
            case 'Cancelled':
                return <Badge variant="error">{t('invoice.status.cancelled')}</Badge>;
            default:
                return <Badge variant="default">{t('invoice.status.unknown')}</Badge>;
        }
    };
    
    // تحميل الفواتير
    const loadPurchases = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const queryParams = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined) {
                    queryParams.append(key, String(value));
                }
            });

                const response = await axios.get<ETAInvoicesResponse>(`/api/eta/invoices?${queryParams.toString()}`);
            const documents = response.data.documents;
            setInvoices(documents);
            setMetadata(response.data.metadata);

            // تطبيق الفلترة على الفواتير
            const filtered = documents.filter(invoice => {
                const matchesSearch = searchTerm === '' || 
                    invoice.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    invoice.issuer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    invoice.receiver.name.toLowerCase().includes(searchTerm.toLowerCase());

                const dateInRange = (!startDate || new Date(invoice.dateTimeIssued) >= new Date(startDate)) &&
                    (!endDate || new Date(invoice.dateTimeIssued) <= new Date(endDate));

                return matchesSearch && dateInRange;
            });

            setFilteredInvoices(filtered);
        } catch (error: any) {
            console.error('Failed to load invoices:', error);
            setError(error.response?.data?.error || t('failedToLoadInvoices'));
        } finally {
            setLoading(false);
        }
    };

    // تحميل الفواتير عند تغيير الفلترة
    useEffect(() => {
        loadPurchases();
    }, [filters.page, filters.pageSize]);

    // تنزيل PDF للفاتورة
    const handleDownloadPDF = async (invoiceId: string) => {
        try {
            const response = await axios.get(`/api/eta/invoices/${invoiceId}/pdf`, {
                responseType: 'blob'
            });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice_${invoiceId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error: any) {
            console.error('Failed to download PDF:', error);
            setError(error.response?.data?.error || t('failedToDownloadPDF'));
        }
    };

    // تنزيل عدة فواتير
    const handleDownloadSelected = async () => {
        if (selectedInvoices.length === 0) {
            return;
        }

        try {
            const response = await axios.post('/api/eta/invoices/download-multiple', {
                invoiceIds: selectedInvoices
            }, {
                responseType: 'blob'
            });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'invoices.zip');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error: any) {
            console.error('Failed to download selected invoices:', error);
            setError(error.response?.data?.error || t('failedToDownloadInvoices'));
        }
    };

    // معالجة تغيير الفلترة
    const handleFilterChange = (name: keyof ETAInvoiceFilterParams, value: string | number) => {
        setFilters(prev => ({
            ...prev,
            [name]: value,
            // إعادة تعيين الصفحة عند تغيير الفلترة
            ...(name !== 'page' && { page: 1 })
        }));
    };

    // معالجة تحديد/إلغاء تحديد الفواتير
    const handleToggleSelect = (invoiceId: string) => {
        setSelectedInvoices(prev => 
            prev.includes(invoiceId) 
                ? prev.filter(id => id !== invoiceId)
                : [...prev, invoiceId]
        );
    };

    const handleSelectAll = (checked: boolean) => {
        setSelectedInvoices(checked ? invoices.map(inv => inv.submissionId) : []);
    };

    return (
        <div className="w-full animate-fade-in-up">
            <div className="bg-surface dark:bg-dark-surface p-4 sm:p-6 rounded-lg border border-border dark:border-dark-border">
                {/* Header */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
                    <div className="w-full sm:max-w-xs">
                        <Input
                            id="searchPurchases"
                            label=""
                            icon={ICONS.search}
                            placeholder={t("searchPurchases")}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                        <Input
                            id="startDate"
                            type="date"
                            label=""
                            value={startDate}
                            onChange={(e) => {
                                setStartDate(e.target.value);
                                handleDateChange();
                            }}
                        />
                        <Input
                            id="endDate"
                            type="date"
                            label=""
                            value={endDate}
                            onChange={(e) => {
                                setEndDate(e.target.value);
                                handleDateChange();
                            }}
                        />
                        <Button icon={ICONS.uploadCloud} className="w-full sm:w-auto">
                            {t("bulkUpload")}
                        </Button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary">
                        <thead className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase bg-background dark:bg-dark-background">
                            <tr>
                                <th scope="col" className="px-6 py-3">{t("supplier")}</th>
                                <th scope="col" className="px-6 py-3">{t("issueDate")}</th>
                                <th scope="col" className="px-6 py-3">{t("total")}</th>
                                <th scope="col" className="px-6 py-3">{t("status")}</th>
                                <th scope="col" className="px-6 py-3 text-center">{t("actions")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInvoices.length > 0 ? filteredInvoices.map((invoice) => (
                                <tr key={invoice.id} className="border-b border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-background">
                                    <th scope="row" className="px-6 py-4 font-medium text-text-primary dark:text-dark-text-primary whitespace-nowrap">
                                        {invoice.supplierName}
                                    </th>
                                    <td className="px-6 py-4">
                                        {new Date(invoice.issueDate).toLocaleDateString(language)}
                                    </td>
                                    <td className="px-6 py-4 font-mono">
                                        {invoice.totalAmount.toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(invoice.status)}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <IconButton tooltip={t("view")}>{ICONS.eye}</IconButton>
                                            <IconButton tooltip={t("download")}>{ICONS.download}</IconButton>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="text-center py-10">
                                        <p className="font-semibold">{t("noPurchasesFound")}</p>
                                        <p className="text-xs mt-1">{t("searchWithDifferentCriteria")}</p>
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

export default PurchasesPage;
