import React, { useState } from 'react';
import { useLocalization } from '../../context/LocalizationContext';
import { ICONS } from '../../constants';
import { Account } from '../../types';
import JournalEntriesPage from './JournalEntriesPage';

type AccountsTab = 'chart' | 'journal';

const MOCK_ACCOUNTS: Account[] = [
    { id: '101', name: 'Cash and Bank', type: 'Asset', balance: 150000.00 },
    { id: '121', name: 'Accounts Receivable', type: 'Asset', balance: 75000.50 },
    { id: '201', name: 'Accounts Payable', type: 'Liability', balance: 45000.00 },
    { id: '301', name: 'Owner\'s Equity', type: 'Equity', balance: 200000.00 },
    { id: '401', name: 'Sales Revenue', type: 'Revenue', balance: 120000.00 },
    { id: '501', name: 'Cost of Goods Sold', type: 'Expense', balance: 65000.00 },
    { id: '151', name: 'Inventory', type: 'Asset', balance: 2500.00 },
];

const ChartOfAccountsPage: React.FC<{ accounts: Account[] }> = ({ accounts }) => {
    const { t } = useLocalization();

    return (
        <div className="animate-fade-in-up">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary">
                    <thead className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase bg-background dark:bg-dark-background">
                        <tr>
                            <th scope="col" className="px-6 py-3">{t('accountName')}</th>
                            <th scope="col" className="px-6 py-3">{t('accountType')}</th>
                            <th scope="col" className="px-6 py-3 text-right rtl:text-left">{t('balance')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {accounts.map((acc) => (
                            <tr key={acc.id} className="border-b border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-background">
                                <th scope="row" className="px-6 py-4 font-medium text-text-primary dark:text-dark-text-primary whitespace-nowrap">{acc.name}</th>
                                <td className="px-6 py-4">{acc.type}</td>
                                <td className="px-6 py-4 text-right rtl:text-left font-mono">{acc.balance.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


const AccountsPage: React.FC = () => {
  const { t } = useLocalization();
  const [activeTab, setActiveTab] = useState<AccountsTab>('chart');
  const [accounts] = useState<Account[]>(MOCK_ACCOUNTS);

  return (
    <div className="w-full animate-fade-in-up">
        <div className="bg-surface dark:bg-dark-surface rounded-lg border border-border dark:border-dark-border">
            <div className="flex border-b border-border dark:border-dark-border">
                <TabButton
                    label={t('chartOfAccounts')}
                    isActive={activeTab === 'chart'}
                    onClick={() => setActiveTab('chart')}
                />
                <TabButton
                    label={t('journalEntries')}
                    isActive={activeTab === 'journal'}
                    onClick={() => setActiveTab('journal')}
                />
            </div>
            <div className="p-6">
                {activeTab === 'chart' && <ChartOfAccountsPage accounts={accounts} />}
                {activeTab === 'journal' && <JournalEntriesPage accounts={accounts} />}
            </div>
        </div>
    </div>
  );
};

interface TabButtonProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
}
const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            isActive
                ? 'border-primary text-primary'
                : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary'
        }`}
    >
        <span>{label}</span>
    </button>
);


export default AccountsPage;