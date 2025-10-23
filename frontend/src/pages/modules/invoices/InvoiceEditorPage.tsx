import React, { useState, useMemo, useEffect } from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import { Invoice, InvoiceLineItem } from '../../../types';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { ICONS } from '../../../constants';
import IconButton from '../../../components/IconButton';

interface InvoiceEditorPageProps {
  invoice: Invoice | null;
  onSaveAsDraft: (invoiceData: Omit<Invoice, 'id' | 'totalAmount' | 'status'>) => void;
  onSaveAndSend: (invoiceData: Omit<Invoice, 'id' | 'totalAmount' | 'status'>) => void;
  onCancel: () => void;
}

const today = new Date().toISOString().split('T')[0];
const nextMonth = new Date();
nextMonth.setMonth(nextMonth.getMonth() + 1);
const dueDateDefault = nextMonth.toISOString().split('T')[0];

const BLANK_INVOICE_DATA: Omit<Invoice, 'id' | 'totalAmount' | 'status'> = {
  customerName: '',
  issueDate: today,
  dueDate: dueDateDefault,
  lineItems: [{ id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0, taxRate: 0.14 }],
  notes: '',
};

const TAX_OPTIONS = [
    { label: 'taxTypeVat14', value: 0.14 },
    { label: 'taxTypeTable5', value: 0.05 },
    { label: 'taxTypeExempt', value: 0 },
]

const InvoiceEditorPage: React.FC<InvoiceEditorPageProps> = ({ invoice, onSaveAsDraft, onSaveAndSend, onCancel }) => {
  const { t } = useLocalization();
  const [invoiceData, setInvoiceData] = useState(BLANK_INVOICE_DATA);

  useEffect(() => {
    if (invoice) {
        setInvoiceData({
            customerName: invoice.customerName,
            issueDate: invoice.issueDate,
            dueDate: invoice.dueDate,
            lineItems: invoice.lineItems.length > 0 ? invoice.lineItems : BLANK_INVOICE_DATA.lineItems,
            notes: invoice.notes
        });
    } else {
        setInvoiceData(BLANK_INVOICE_DATA);
    }
  }, [invoice]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInvoiceData(prev => ({ ...prev, [name]: value }));
  };

  const handleLineItemChange = (id: string, field: keyof Omit<InvoiceLineItem, 'id'>, value: string | number) => {
    setInvoiceData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addLineItem = () => {
    setInvoiceData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0, taxRate: 0.14 }],
    }));
  };
  
  const removeLineItem = (id: string) => {
    setInvoiceData(prev => ({
        ...prev,
        lineItems: prev.lineItems.filter(item => item.id !== id),
    }));
  };

  const { subtotal, totalTax, total } = useMemo(() => {
    const subtotal = invoiceData.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const totalTax = invoiceData.lineItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice * item.taxRate), 0);
    const total = subtotal + totalTax;
    return { subtotal, totalTax, total };
  }, [invoiceData.lineItems]);

  const handleSaveDraftClick = () => {
      onSaveAsDraft(invoiceData);
  }
  
  const handleSaveAndSendClick = () => {
      onSaveAndSend(invoiceData);
  }

  const inputClasses = "bg-background dark:bg-dark-background";
  const selectClasses = "w-full bg-background dark:bg-dark-background border border-border dark:border-dark-border rounded-md py-2 px-2 text-text-primary dark:text-dark-text-primary focus:ring-primary focus:border-primary";

  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in-up">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-text-primary dark:text-dark-text-primary">{invoice ? t('editInvoice') : t('createInvoice')}</h2>
        <Button variant="ghost" icon={ICONS.back} onClick={onCancel}>
          {t('backToInvoices')}
        </Button>
      </div>

      <div className="bg-surface dark:bg-dark-surface p-4 sm:p-8 rounded-lg border border-border dark:border-dark-border space-y-8">
        {/* Customer & Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                <h3 className="font-semibold text-text-primary dark:text-dark-text-primary mb-2">{t('billTo')}</h3>
                <Input id="customerName" name="customerName" label={t('customerNameLabel')} value={invoiceData.customerName} onChange={handleInputChange} />
            </div>
            <div className="space-y-4">
                <h3 className="font-semibold text-text-primary dark:text-dark-text-primary mb-2">{t('invoiceDetails')}</h3>
                <div className="grid grid-cols-2 gap-4">
                    <Input id="issueDate" name="issueDate" label={t('issueDate')} type="date" value={invoiceData.issueDate} onChange={handleInputChange}/>
                    <Input id="dueDate" name="dueDate" label={t('dueDate')} type="date" value={invoiceData.dueDate} onChange={handleInputChange}/>
                </div>
            </div>
        </div>

        {/* Line Items Table */}
        <div>
            <h3 className="font-semibold text-text-primary dark:text-dark-text-primary mb-2">{t('items')}</h3>
            <div className="overflow-x-auto">
                 <table className="w-full text-sm">
                    <thead className="text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary uppercase">
                        <tr>
                            <th className="p-2 w-[40%]">{t('itemDescription')}</th>
                            <th className="p-2">{t('quantity')}</th>
                            <th className="p-2">{t('unitPrice')}</th>
                            <th className="p-2">{t('itemTax')}</th>
                            <th className="p-2 text-right rtl:text-left">{t('total')}</th>
                            <th className="p-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoiceData.lineItems.map((item) => (
                             <tr key={item.id} className="border-b border-border dark:border-dark-border last:border-0">
                                <td className="p-2"><Input id={`desc-${item.id}`} label="" value={item.description} onChange={e => handleLineItemChange(item.id, 'description', e.target.value)} className={inputClasses}/></td>
                                <td className="p-2"><Input id={`qty-${item.id}`} label="" type="number" value={item.quantity} onChange={e => handleLineItemChange(item.id, 'quantity', Number(e.target.value))} className={inputClasses}/></td>
                                <td className="p-2"><Input id={`price-${item.id}`} label="" type="number" value={item.unitPrice} onChange={e => handleLineItemChange(item.id, 'unitPrice', Number(e.target.value))} className={inputClasses}/></td>
                                <td className="p-2">
                                    <select 
                                        id={`tax-${item.id}`} 
                                        value={item.taxRate} 
                                        onChange={e => handleLineItemChange(item.id, 'taxRate', Number(e.target.value))}
                                        className={selectClasses}
                                    >
                                        {TAX_OPTIONS.map(opt => (
                                            <option key={opt.value} value={opt.value}>{t(opt.label)}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className="p-2 text-right rtl:text-left text-text-primary dark:text-dark-text-primary font-mono">
                                    {((item.quantity * item.unitPrice) * (1 + item.taxRate)).toFixed(2)}
                                </td>
                                <td className="p-2 text-center"><IconButton onClick={() => removeLineItem(item.id)} className="text-red-500/80 hover:text-red-500 hover:bg-red-500/10">{ICONS.trashSolid}</IconButton></td>
                            </tr>
                        ))}
                    </tbody>
                 </table>
            </div>
             <Button variant="secondary" icon={ICONS.add} onClick={addLineItem} className="mt-4">
                {t('addLineItem')}
            </Button>
        </div>

        {/* Summary & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
             <div>
                <h3 className="font-semibold text-text-primary dark:text-dark-text-primary mb-2">{t('notes')}</h3>
                <textarea id="notes" name="notes" rows={4} className="w-full bg-background dark:bg-dark-background border border-border dark:border-dark-border rounded-md py-2 px-3 text-text-primary dark:text-dark-text-primary placeholder-text-secondary dark:placeholder-dark-text-secondary focus:ring-primary focus:border-primary" placeholder={t('notesPlaceholder')} value={invoiceData.notes} onChange={handleInputChange}></textarea>
             </div>
             <div className="bg-background dark:bg-dark-background p-4 rounded-lg space-y-2 border border-border dark:border-dark-border">
                 <div className="flex justify-between text-text-secondary dark:text-dark-text-secondary"><p>{t('subtotal')}</p><p className="font-mono">{subtotal.toFixed(2)}</p></div>
                 <div className="flex justify-between text-text-secondary dark:text-dark-text-secondary"><p>{t('tax')}</p><p className="font-mono">{totalTax.toFixed(2)}</p></div>
                 <div className="flex justify-between font-bold text-text-primary dark:text-dark-text-primary text-lg border-t border-border dark:border-dark-border pt-2 mt-2"><p>{t('total')}</p><p className="font-mono">{total.toFixed(2)}</p></div>
             </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 pt-4 border-t border-border dark:border-dark-border">
            <Button variant="secondary" onClick={handleSaveDraftClick}>{t('saveAsDraft')}</Button>
            <Button variant="primary" onClick={handleSaveAndSendClick}>{t('saveAndSend')}</Button>
        </div>

      </div>
    </div>
  );
};

export default InvoiceEditorPage;