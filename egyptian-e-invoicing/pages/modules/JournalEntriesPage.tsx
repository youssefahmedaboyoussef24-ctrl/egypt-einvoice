import React, { useState } from 'react';
import { useLocalization } from '../../context/LocalizationContext';
import { JournalEntry, Account } from '../../types';
import Button from '../../components/Button';
import { ICONS } from '../../constants';
import AddJournalEntryModal from '../../components/AddJournalEntryModal';

const MOCK_ENTRIES: JournalEntry[] = [
    { id: 'JE-001', date: '2023-10-26', description: 'Cash sale of goods', account: 'Sales Revenue', debit: 0, credit: 5000.00 },
    { id: 'JE-002', date: '2023-10-26', description: 'Cash sale of goods', account: 'Cash and Bank', debit: 5000.00, credit: 0 },
    { id: 'JE-003', date: '2023-10-25', description: 'Purchase of inventory on credit', account: 'Accounts Payable', debit: 0, credit: 2500.00 },
    { id: 'JE-004', date: '2023-10-25', description: 'Purchase of inventory on credit', account: 'Inventory', debit: 2500.00, credit: 0 },
];

interface JournalEntriesPageProps {
    accounts: Account[];
}

const JournalEntriesPage: React.FC<JournalEntriesPageProps> = ({ accounts }) => {
    const { t, language } = useLocalization();
    const [entries, setEntries] = useState<JournalEntry[]>(MOCK_ENTRIES);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleAddEntry = (newEntries: JournalEntry[]) => {
        setEntries(prev => [...newEntries, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };

    return (
        <>
            <div className="animate-fade-in-up">
                <div className="text-right mb-4">
                    <Button icon={ICONS.add} onClick={() => setIsModalOpen(true)}>{t('addEntry')}</Button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary">
                        <thead className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase bg-background dark:bg-dark-background">
                            <tr>
                                <th scope="col" className="px-6 py-3">{t('entryDate')}</th>
                                <th scope="col" className="px-6 py-3">{t('entryDescription')}</th>
                                <th scope="col" className="px-6 py-3">{t('account')}</th>
                                <th scope="col" className="px-6 py-3 text-right rtl:text-left">{t('debit')}</th>
                                <th scope="col" className="px-6 py-3 text-right rtl:text-left">{t('credit')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map((entry) => (
                                <tr key={entry.id} className="border-b border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-background">
                                    <td className="px-6 py-4">{new Date(entry.date).toLocaleDateString(language)}</td>
                                    <th scope="row" className="px-6 py-4 font-medium text-text-primary dark:text-dark-text-primary whitespace-nowrap">{entry.description}</th>
                                    <td className="px-6 py-4">{entry.account}</td>
                                    <td className="px-6 py-4 text-right rtl:text-left font-mono">{entry.debit > 0 ? entry.debit.toFixed(2) : '-'}</td>
                                    <td className="px-6 py-4 text-right rtl:text-left font-mono">{entry.credit > 0 ? entry.credit.toFixed(2) : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            <AddJournalEntryModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAddEntry={handleAddEntry}
                accounts={accounts}
            />
        </>
    );
};

export default JournalEntriesPage;