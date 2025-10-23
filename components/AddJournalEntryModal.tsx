import React, { useState, useMemo } from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { Account, JournalEntry } from '../types';
import Button from './Button';
import Input from './Input';
import { ICONS } from '../constants';
import IconButton from './IconButton';

interface AddJournalEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEntry: (entries: JournalEntry[]) => void;
  accounts: Account[];
}

interface EntryLine {
  id: string;
  accountId: string;
  debit: number;
  credit: number;
}

const AddJournalEntryModal: React.FC<AddJournalEntryModalProps> = ({ isOpen, onClose, onAddEntry, accounts }) => {
  const { t } = useLocalization();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [lines, setLines] = useState<EntryLine[]>([
    { id: crypto.randomUUID(), accountId: '', debit: 0, credit: 0 },
    { id: crypto.randomUUID(), accountId: '', debit: 0, credit: 0 },
  ]);
  const [error, setError] = useState('');

  const { totalDebit, totalCredit, isBalanced } = useMemo(() => {
    const totalDebit = lines.reduce((sum, line) => sum + Number(line.debit), 0);
    const totalCredit = lines.reduce((sum, line) => sum + Number(line.credit), 0);
    return {
      totalDebit,
      totalCredit,
      isBalanced: totalDebit === totalCredit && totalDebit > 0,
    };
  }, [lines]);

  const handleLineChange = (id: string, field: keyof EntryLine, value: string | number) => {
    setLines(prev => prev.map(line => line.id === id ? { ...line, [field]: value } : line));
  };
  
  const addLine = () => {
    setLines(prev => [...prev, { id: crypto.randomUUID(), accountId: '', debit: 0, credit: 0 }]);
  };
  
  const removeLine = (id: string) => {
    setLines(prev => prev.filter(line => line.id !== id));
  };
  
  const resetState = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setLines([
        { id: crypto.randomUUID(), accountId: '', debit: 0, credit: 0 },
        { id: crypto.randomUUID(), accountId: '', debit: 0, credit: 0 },
    ]);
    setError('');
  }

  const handleAdd = () => {
    if (!isBalanced) {
      setError(t('debitsAndCreditsNotEqual'));
      return;
    }
    setError('');
    
    const newEntries: JournalEntry[] = lines
      .filter(line => line.accountId && (line.debit > 0 || line.credit > 0))
      .map(line => ({
        id: `JE-${Date.now()}-${Math.random()}`,
        date,
        description,
        account: accounts.find(acc => acc.id === line.accountId)?.name || 'Unknown',
        debit: Number(line.debit),
        credit: Number(line.credit),
      }));
      
    onAddEntry(newEntries);
    resetState();
    onClose();
  };
  
  if (!isOpen) return null;

  const inputClasses = "bg-background dark:bg-dark-background";
  const selectClasses = "w-full bg-background dark:bg-dark-background border border-border dark:border-dark-border rounded-md py-2 px-2 text-text-primary dark:text-dark-text-primary focus:ring-primary focus:border-primary";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-xl w-full max-w-2xl m-4 p-6 border border-border dark:border-dark-border">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-text-primary dark:text-dark-text-primary">{t('addEntry')}</h2>
          <button onClick={onClose} className="text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary">{ICONS.close}</button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input id="entryDate" label={t('entryDate')} type="date" value={date} onChange={e => setDate(e.target.value)} />
            <Input id="entryDescription" label={t('entryDescription')} value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-2">{t('entryLines')}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary uppercase">
                  <tr>
                    <th className="p-2 w-2/5">{t('account')}</th>
                    <th className="p-2">{t('debit')}</th>
                    <th className="p-2">{t('credit')}</th>
                    <th className="p-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map(line => (
                    <tr key={line.id} className="border-b border-border dark:border-dark-border last:border-0">
                      <td className="p-1">
                        <select
                          value={line.accountId}
                          onChange={e => handleLineChange(line.id, 'accountId', e.target.value)}
                          className={selectClasses}
                        >
                          <option value="">{t('selectAccount')}</option>
                          {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                        </select>
                      </td>
                      <td className="p-1">
                        <Input label="" id={`debit-${line.id}`} type="number" value={line.debit} onChange={e => handleLineChange(line.id, 'debit', e.target.value)} className={inputClasses}/>
                      </td>
                       <td className="p-1">
                        <Input label="" id={`credit-${line.id}`} type="number" value={line.credit} onChange={e => handleLineChange(line.id, 'credit', e.target.value)} className={inputClasses}/>
                      </td>
                      <td className="p-1 text-center">
                        {lines.length > 2 && <IconButton onClick={() => removeLine(line.id)} className="text-red-500/80 hover:text-red-500">{ICONS.trashSolid}</IconButton>}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                    <tr className="border-t-2 border-border dark:border-dark-border font-bold text-text-primary dark:text-dark-text-primary">
                        <td className="p-2 text-right rtl:text-left">{t('totals')}</td>
                        <td className="p-2 font-mono">{totalDebit.toFixed(2)}</td>
                        <td className="p-2 font-mono">{totalCredit.toFixed(2)}</td>
                        <td></td>
                    </tr>
                </tfoot>
              </table>
            </div>
            <Button variant="secondary" icon={ICONS.add} onClick={addLine} className="mt-2">
              {t('addEntryLine')}
            </Button>
          </div>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </div>
        <div className="flex justify-end gap-4 mt-6">
          <Button variant="secondary" onClick={onClose}>{t('cancel')}</Button>
          <Button variant="primary" onClick={handleAdd} disabled={!isBalanced}>{t('saveEntry')}</Button>
        </div>
      </div>
    </div>
  );
};

export default AddJournalEntryModal;