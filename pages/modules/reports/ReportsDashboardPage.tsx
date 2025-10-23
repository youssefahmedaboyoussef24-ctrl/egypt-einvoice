import React from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import StatCard from '../../../components/StatCard';
import { ICONS } from '../../../constants';
import BarChart from '../../../components/BarChart';
import Button from '../../../components/Button';

const MOCK_REVENUE_DATA: { name: string; revenue: number }[] = [];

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
          value="EGP 0.00"
          icon={ICONS.dollarSign}
          change="0% this month"
          changeType={undefined}
        />
        <StatCard 
          title={t('overdueInvoices')}
          value="0"
          icon={ICONS.clock}
          change="0 from last week"
          changeType={undefined}
        />
        <StatCard 
          title={t('revenueByCustomer')}
          value="-"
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