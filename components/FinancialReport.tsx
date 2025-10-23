import React from 'react';
import { useLocalization } from '../context/LocalizationContext';
import { FinancialReportSection, FinancialReportItem } from '../types';

interface FinancialReportProps {
  title: string;
  sections: FinancialReportSection[];
  grandTotal?: FinancialReportItem;
}

const FinancialReport: React.FC<FinancialReportProps> = ({ title, sections, grandTotal }) => {
    const { t } = useLocalization();

    const formatValue = (value: number) => {
        return new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' }).format(value);
    }

    return (
        <div className="bg-surface dark:bg-dark-surface p-6 rounded-lg border border-border dark:border-dark-border mt-6 animate-fade-in-up">
            <h3 className="text-xl font-bold text-center text-text-primary dark:text-dark-text-primary mb-6">{title}</h3>
            <div className="space-y-6">
                {sections.map((section, sectionIndex) => (
                    <div key={sectionIndex}>
                        <h4 className="font-semibold text-lg text-text-primary dark:text-dark-text-primary border-b border-border dark:border-dark-border pb-2 mb-2">{t(section.title)}</h4>
                        <ul className="space-y-1">
                            {section.items.map((item, itemIndex) => (
                                <li key={itemIndex} className={`flex justify-between items-center py-1 ${item.isSubtotal ? 'font-semibold text-text-primary dark:text-dark-text-primary' : 'text-text-secondary dark:text-dark-text-secondary'}`}>
                                    <span className={item.isSubtotal ? '' : 'pl-4'}>{t(item.name)}</span>
                                    <span className="font-mono">{formatValue(item.value)}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex justify-between items-center py-2 border-t border-border dark:border-dark-border mt-2 font-bold text-text-primary dark:text-dark-text-primary text-md">
                            <span>{t(section.total.name)}</span>
                            <span className="font-mono">{formatValue(section.total.value)}</span>
                        </div>
                    </div>
                ))}

                {grandTotal && (
                    <div className="flex justify-between items-center p-4 border-t-2 border-primary mt-4 font-bold text-text-primary dark:text-dark-text-primary text-xl bg-background dark:bg-dark-background rounded-md">
                        <span>{t(grandTotal.name)}</span>
                        <span className="font-mono">{formatValue(grandTotal.value)}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FinancialReport;