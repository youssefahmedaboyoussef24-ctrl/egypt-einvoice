import React from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import StatCard from '../../../components/StatCard';
import { ICONS } from '../../../constants';
import BarChart from '../../../components/BarChart';
import Button from '../../../components/Button';

const MOCK_REVENUE_DATA = [
    { name: 'Jan', revenue: 65000 },
    { name: 'Feb', revenue: 59000 },
    { name: 'Mar', revenue: 80000 },
    { name: 'Apr', revenue: 81000 },
    { name: 'May', revenue: 56000 },
    { name: 'Jun', revenue: 55000 },
    { name: 'Jul', revenue: 40000 },
    { name: 'Aug', revenue: 90000 },
    { name: 'Sep', revenue: 72000 },
    { name: 'Oct', revenue: 110000 },
    { name: 'Nov', revenue: 120000 },
    { name: 'Dec', revenue: 95000 },
];

interface ReportsDashboardPageProps {
  onNavigateToPnL: () => void;
  onNavigateToBalanceSheet: () => void;
}

const ReportsDashboardPage: React.FC<ReportsDashboardPageProps> = ({ onNavigateToPnL, onNavigateToBalanceSheet }) => {
  const { t } = useLocalization();
  return (
    <div className="w-full space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title={t('totalSales')}
          value="EGP 1,250,450.75"
          icon={ICONS.dollarSign}
          change="+12.5% this month"
          changeType="increase"
        />
        <StatCard 
          title={t('overdueInvoices')}
          value="14"
          icon={ICONS.clock}
          change="+2 from last week"
          changeType="decrease"
        />
        <StatCard 
          title={t('revenueByCustomer')}
          value="Top: Modern Trade Inc."
          icon={ICONS.users}
          change="EGP 350,120.00"
        />
      </div>
      
      {/* Charts and Financial Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-surface dark:bg-dark-surface p-6 rounded-lg border border-border dark:border-dark-border">
          <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-4">{t('monthlyRevenue')}</h3>
          <div className="h-80">
              <BarChart data={MOCK_REVENUE_DATA} />
          </div>
        </div>
        <div className="bg-surface dark:bg-dark-surface p-6 rounded-lg border border-border dark:border-dark-border">
            <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-4">{t('financialReports')}</h3>
            <div className="space-y-3">
                <Button variant="secondary" className="w-full justify-start" onClick={onNavigateToPnL}>{t('profitAndLoss')}</Button>
                <Button variant="secondary" className="w-full justify-start" onClick={onNavigateToBalanceSheet}>{t('balanceSheet')}</Button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsDashboardPage;