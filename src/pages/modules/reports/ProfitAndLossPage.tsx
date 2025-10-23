import React, { useState } from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { ICONS } from '../../../constants';
import FinancialReport from '../../../components/FinancialReport';
import { FinancialReportSection } from '../../../types';

interface ProfitAndLossPageProps {
  onBack: () => void;
}

const MOCK_PNL_DATA: FinancialReportSection[] = [
    {
        title: 'revenue',
        items: [
            { name: 'Sales Revenue', value: 1250450.75 },
            { name: 'Service Revenue', value: 150000.00 },
        ],
        total: { name: 'Total Revenue', value: 1400450.75, isSubtotal: true },
    },
    {
        title: 'cogs',
        items: [
            { name: 'Cost of Goods Sold', value: 750200.50 },
        ],
        total: { name: 'grossProfit', value: 650250.25, isSubtotal: true },
    },
    {
        title: 'operatingExpenses',
        items: [
            { name: 'Salaries and Wages', value: 120000.00 },
            { name: 'Rent Expense', value: 60000.00 },
            { name: 'Utilities Expense', value: 25000.00 },
        ],
        total: { name: 'Total Operating Expenses', value: 205000.00, isSubtotal: true },
    }
];

const ProfitAndLossPage: React.FC<ProfitAndLossPageProps> = ({ onBack }) => {
    const { t } = useLocalization();
    const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [reportData, setReportData] = useState<FinancialReportSection[] | null>(null);

    const handleGenerateReport = () => {
        // Mock data fetching
        setReportData(MOCK_PNL_DATA);
    };

    const netIncome = reportData 
        ? reportData[1].total.value - reportData[2].total.value // Gross Profit - Total OpEx
        : 0;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-text-primary dark:text-dark-text-primary">{t('profitAndLossTitle')}</h2>
                <Button variant="ghost" icon={ICONS.back} onClick={onBack}>
                    {t('backToReports')}
                </Button>
            </div>

            <div className="bg-surface dark:bg-dark-surface p-4 sm:p-6 rounded-lg border border-border dark:border-dark-border">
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
                    <Button onClick={handleGenerateReport} className="w-full sm:w-auto">
                        {t('generateReport')}
                    </Button>
                </div>
            </div>

            {reportData && (
                <FinancialReport 
                    title={`${t('profitAndLossTitle')} (${startDate} - ${endDate})`}
                    sections={reportData}
                    grandTotal={{ name: 'netIncome', value: netIncome }}
                />
            )}
        </div>
    );
};

export default ProfitAndLossPage;