import React from 'react';
import { useLocalization } from '../../../context/LocalizationContext';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import Select from '../../../components/Select';
import DatePicker from '../../../components/DatePicker';
import { ICONS } from '../../../constants';

interface FiltersPanelProps {
    filters: {
        dateFrom: string;
        dateTo: string;
        status: string;
        documentType: string;
        receiverId: string;
        documentNumber: string;
    };
    onFilterChange: (filters: any) => void;
    onReset: () => void;
}

const FiltersPanel: React.FC<FiltersPanelProps> = ({ filters, onFilterChange, onReset }) => {
    const { t } = useLocalization();

    return (
        <div className="bg-white dark:bg-dark-surface p-4 rounded-lg shadow-sm border border-border dark:border-dark-border">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <DatePicker
                    label={t('dateFrom')}
                    value={filters.dateFrom}
                    onChange={(value) => onFilterChange({ ...filters, dateFrom: value })}
                />
                
                <DatePicker
                    label={t('dateTo')}
                    value={filters.dateTo}
                    onChange={(value) => onFilterChange({ ...filters, dateTo: value })}
                />

                <Select
                    label={t('documentType')}
                    value={filters.documentType}
                    onChange={(e) => onFilterChange({ ...filters, documentType: e.target.value })}
                    options={[
                        { value: '', label: t('all') },
                        { value: 'I', label: t('invoice') },
                        { value: 'C', label: t('creditNote') },
                        { value: 'D', label: t('debitNote') }
                    ]}
                />

                <Select
                    label={t('status')}
                    value={filters.status}
                    onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
                    options={[
                        { value: '', label: t('all') },
                        { value: 'SUBMITTED', label: t('submitted') },
                        { value: 'VALID', label: t('valid') },
                        { value: 'INVALID', label: t('invalid') },
                        { value: 'REJECTED', label: t('rejected') },
                        { value: 'CANCELLED', label: t('cancelled') }
                    ]}
                />

                <Input
                    label={t('receiverId')}
                    value={filters.receiverId}
                    onChange={(e) => onFilterChange({ ...filters, receiverId: e.target.value })}
                    placeholder={t('enterReceiverId')}
                />

                <Input
                    label={t('documentNumber')}
                    value={filters.documentNumber}
                    onChange={(e) => onFilterChange({ ...filters, documentNumber: e.target.value })}
                    placeholder={t('enterDocumentNumber')}
                />
            </div>

            <div className="flex justify-end mt-4 gap-2">
                <Button
                    variant="secondary"
                    onClick={onReset}
                    icon={ICONS.refresh}
                >
                    {t('resetFilters')}
                </Button>
                <Button
                    variant="primary"
                    onClick={() => onFilterChange(filters)}
                    icon={ICONS.search}
                >
                    {t('applyFilters')}
                </Button>
            </div>
        </div>
    );
};

export default FiltersPanel;