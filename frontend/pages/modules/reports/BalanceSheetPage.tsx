import React, { useState } from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { ICONS } from '../../../constants';
import FinancialReport from '../../../components/FinancialReport';
import { FinancialReportSection } from '../../../types';

interface BalanceSheetPageProps {
  onBack: () => void;
}

const MOCK_BALANCE_SHEET_DATA: FinancialReportSection[] = [
    {
        title: 'assets',
        items: [
            { name: 'currentAssets', value: 0, isSubtotal: true },
            { name: 'Cash and Bank', value: 150000.00 },
            { name: 'Accounts Receivable', value: 75000.50 },
            { name: 'Inventory', value: 120000.00 },
            { name: 'nonCurrentAssets', value: 0, isSubtotal: true },
            { name: 'Property, Plant, and Equipment', value: 500000.00 },
        ],
        total: { name: 'totalAssets', value: 845000.50 },
    },
    {
        title: 'liabilitiesAndEquity',
        items: [
            { name: 'currentLiabilities', value: 0, isSubtotal: true },
            { name: 'Accounts Payable', value: 45000.00 },
            { name: 'Short-term Loans', value: 50000.00 },
            { name: 'nonCurrentLiabilities', value: 0, isSubtotal: true },
            { name: 'Long-term Debt', value: 200000.00 },
            { name: 'totalLiabilities', value: 295000.00, isSubtotal: true },
            { name: 'equity', value: 0, isSubtotal: true },
            { name: 'Owner\'s Capital', value: 400000.00 },
            { name: 'Retained Earnings', value: 150000.50 },
            { name: 'totalEquity', value: 550000.50, isSubtotal: true },
        ],
        total: { name: 'totalLiabilitiesAndEquity', value: 845000.50 },
    }
];

const BalanceSheetPage: React.FC<BalanceSheetPageProps> = ({ onBack }) => {
    const { t } = useLocalization();
    const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split('T')[0]);
    const [reportData, setReportData] = useState<FinancialReportSection[] | null>(null);

    const handleGenerateReport = () => {
        // Mock data fetching
        setReportData(MOCK_BALANCE_SHEET_DATA);
    };
    
    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-text-primary dark:text-dark-text-primary">{t('balanceSheetTitle')}</h2>
                <Button variant="ghost" icon={ICONS.back} onClick={onBack}>
                    {t('backToReports')}
                </Button>
            </div>

            <div className="bg-surface dark:bg-dark-surface p-4 sm:p-6 rounded-lg border border-border dark:border-dark-border">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                    <Input
                        id="asOfDate"
                        label={t('asOfDate')}
                        type="date"
                        value={asOfDate}
                        onChange={(e) => setAsOfDate(e.target.value)}
                    />
                    <div className="lg:col-start-3">
                        <Button onClick={handleGenerateReport} className="w-full sm:w-auto">
                            {t('generateReport')}
                        </Button>
                    </div>
                </div>
            </div>

            {reportData && (
                <FinancialReport 
                    title={`${t('balanceSheetTitle')} (${t('asOfDate')} ${asOfDate})`}
                    sections={reportData}
                />
            )}
        </div>
    );
};

export default BalanceSheetPage;