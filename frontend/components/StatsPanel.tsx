import React from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import StatCard from '../../../components/StatCard';
import { ICONS } from '../../../constants';

interface InvoiceStats {
    totalInvoices: number;
    totalAmount: number;
    pendingCount: number;
    validCount: number;
    rejectedCount: number;
    todayCount: number;
}

interface StatsPanelProps {
    stats: InvoiceStats;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
    const { t } = useLocalization();

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
            <StatCard
                title={t('totalInvoices')}
                value={stats.totalInvoices.toString()}
                icon={ICONS.document}
                trend={undefined}
            />
            
            <StatCard
                title={t('totalAmount')}
                value={stats.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                prefix="EGP"
                icon={ICONS.money}
                trend={undefined}
            />

            <StatCard
                title={t('pendingInvoices')}
                value={stats.pendingCount.toString()}
                icon={ICONS.clock}
                variant="warning"
            />

            <StatCard
                title={t('validInvoices')}
                value={stats.validCount.toString()}
                icon={ICONS.check}
                variant="success"
            />

            <StatCard
                title={t('rejectedInvoices')}
                value={stats.rejectedCount.toString()}
                icon={ICONS.x}
                variant="danger"
            />

            <StatCard
                title={t('todayInvoices')}
                value={stats.todayCount.toString()}
                icon={ICONS.calendar}
                trend={{
                    value: stats.todayCount,
                    label: t('today')
                }}
            />
        </div>
    );
};

export default StatsPanel;