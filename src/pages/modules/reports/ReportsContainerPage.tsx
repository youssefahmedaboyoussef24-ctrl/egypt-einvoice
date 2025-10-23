import React, { useState } from 'react';
import ReportsDashboardPage from './ReportsDashboardPage';
import ProfitAndLossPage from './ProfitAndLossPage';
import BalanceSheetPage from './BalanceSheetPage';

type ReportView = 'dashboard' | 'p&l' | 'balance-sheet';

const ReportsContainerPage: React.FC = () => {
    const [view, setView] = useState<ReportView>('dashboard');

    const renderView = () => {
        switch (view) {
            case 'p&l':
                return <ProfitAndLossPage onBack={() => setView('dashboard')} />;
            case 'balance-sheet':
                return <BalanceSheetPage onBack={() => setView('dashboard')} />;
            case 'dashboard':
            default:
                return (
                    <ReportsDashboardPage
                        onNavigateToPnL={() => setView('p&l')}
                        onNavigateToBalanceSheet={() => setView('balance-sheet')}
                    />
                );
        }
    };

    return (
        <div className="w-full animate-fade-in-up">
            {renderView()}
        </div>
    );
};

export default ReportsContainerPage;
