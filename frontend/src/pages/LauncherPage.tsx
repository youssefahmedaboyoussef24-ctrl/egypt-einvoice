import React, { useState, useMemo } from 'react';
import Header from '../components/Header';
import { useLocalization } from '../context/LocalizationContext';
import { Company } from '../types';
import Input from '../components/Input';
import { ICONS } from '../constants';
import Button from '../components/Button';
import CompanyCard from '../components/CompanyCard';
import CreateCompanyModal from '../components/CreateCompanyModal';

interface LauncherPageProps {
  companies: Company[];
  onConnect: (company: Company) => void;
  onCreateAndSetup: (newCompanyData: Omit<Company, 'id' | 'lastLogin'>) => void;
}

const LauncherPage: React.FC<LauncherPageProps> = ({ companies, onConnect, onCreateAndSetup }) => {
  const { t } = useLocalization();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredCompanies = useMemo(() => {
    return companies.filter(company =>
      company.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [companies, searchTerm]);

  return (
    <>
      <Header />
      <main className="p-4 sm:p-8 max-w-4xl mx-auto">
        <div className="bg-surface dark:bg-dark-surface p-6 rounded-lg border border-border dark:border-dark-border">
          <h2 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-4">{t('selectCompany')}</h2>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Input
              id="search"
              label=""
              icon={ICONS.search}
              placeholder={t('searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-grow"
            />
            <Button
              onClick={() => setIsModalOpen(true)}
              icon={ICONS.add}
              className="w-full sm:w-auto"
            >
              {t('createNewCompany')}
            </Button>
          </div>

          <div className="space-y-4">
            {filteredCompanies.length > 0 ? (
              filteredCompanies.map(company => (
                <CompanyCard key={company.id} company={company} onConnect={() => onConnect(company)} />
              ))
            ) : (
                <div className="text-center py-10 text-text-secondary dark:text-dark-text-secondary">
                    <p>{t('noCompanies')}</p>
                </div>
            )}
          </div>
        </div>
      </main>
      <CreateCompanyModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={onCreateAndSetup}
      />
    </>
  );
};

export default LauncherPage;