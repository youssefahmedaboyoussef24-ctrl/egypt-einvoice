import React, { useState } from 'react';
import { useLocalization } from '../../context/LocalizationContext';
import { useSettings } from '../../context/SettingsContext';
import { useLicense } from '../../context/LicenseContext';
import { AppUser } from '../../types';
import { ICONS } from '../../constants';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import AddUserModal from '../../components/AddUserModal';

type SettingsTab = 'profile' | 'tax' | 'users' | 'license';

const MOCK_USERS: AppUser[] = [
    { id: 'usr_1', name: 'Mohamed Ali', email: 'm.ali@alahram.com', role: 'Admin', lastActive: '2023-10-26T10:00:00Z' },
    { id: 'usr_2', name: 'Fatima Zahra', email: 'f.zahra@alahram.com', role: 'Standard', lastActive: '2023-10-25T14:30:00Z' },
    { id: 'usr_3', name: 'Ahmed Hassan', email: 'a.hassan@alahram.com', role: 'Read-only', lastActive: '2023-10-24T09:15:00Z' },
];

interface SettingsPageProps {
  onActivate: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ onActivate }) => {
  const { t, language } = useLocalization();
        const { settings, isAuthenticated, updateSettings, handleAuthenticate, statusMessage } = useSettings();
  const { license } = useLicense();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  
  // States for Company Profile
  const [companyProfile, setCompanyProfile] = useState({
      nameEn: 'Al-Ahram Trading Co.',
      nameAr: 'شركة الأهرام للتجارة',
      taxId: '123-456-789',
      regNum: '98765'
  });
  const [profileSaveStatus, setProfileSaveStatus] = useState('');

  // States for Tax Settings
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState(false);

    // Reset authError when switching to v0.9
    React.useEffect(() => {
        if (settings.apiVersion === 'v0.9') {
            setAuthError(false);
        }
    }, [settings.apiVersion]);
  
  // States for User Management
  const [users, setUsers] = useState<AppUser[]>(MOCK_USERS);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setCompanyProfile(prev => ({...prev, [e.target.name]: e.target.value}));
  }

  const handleProfileSave = () => {
      console.log("Saving profile:", companyProfile);
      setProfileSaveStatus(t('changesSaved'));
      setTimeout(() => setProfileSaveStatus(''), 2000);
  }

    // New: One-step validate company
    const { validateCompany } = useSettings();
    const [validateResult, setValidateResult] = useState<any>(null);
    const handleValidateClick = async () => {
        setAuthLoading(true);
        setAuthError(false);
        setValidateResult(null);
        const result = await validateCompany();
        setValidateResult(result);
        if (!result.success) setAuthError(true);
        setAuthLoading(false);
    };
  
  const handleAddNewUser = (newUser: Omit<AppUser, 'id' | 'lastActive'>) => {
    const userToAdd: AppUser = {
        ...newUser,
        id: `usr_${users.length + 1}`,
        lastActive: new Date().toISOString()
    };
    setUsers(prev => [userToAdd, ...prev]);
  };
  
  const getRoleBadge = (role: AppUser['role']) => {
      switch(role) {
          case 'Admin': return <Badge colorScheme='green'>{t('roleAdmin')}</Badge>;
          case 'Standard': return <Badge colorScheme='blue'>{t('roleStandard')}</Badge>;
          case 'Read-only': return <Badge colorScheme='yellow'>{t('roleReadOnly')}</Badge>;
      }
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'tax':
        return (
            <div className="space-y-6 animate-fade-in-up">
                <div>
                    <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-1">{t('etaIntegration')}</h3>
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary">Manage your integration settings with the Egyptian Tax Authority.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input id="clientId" label={t('clientId')} value={settings.clientId} onChange={(e) => updateSettings({ clientId: e.target.value })} />
                    <Input id="clientSecret" label={t('clientSecret')} type="password" value={settings.clientSecret} onChange={(e) => updateSettings({ clientSecret: e.target.value })}/>
                </div>
                
                <div>
                    <h4 className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-2">{t('apiVersion')}</h4>
                    <div className="flex gap-4">
                        <RadioOption id="v0.9" name="apiVersion" label={t('v09Label')} value="v0.9" checked={settings.apiVersion === 'v0.9'} onChange={(e) => updateSettings({ apiVersion: e.target.value as 'v0.9' | 'v1.0' })} />
                        <RadioOption id="v1.0" name="apiVersion" label={t('v10Label')} value="v1.0" checked={settings.apiVersion === 'v1.0'} onChange={(e) => updateSettings({ apiVersion: e.target.value as 'v0.9' | 'v1.0' })} />
                    </div>
                </div>

                <div className="bg-background dark:bg-dark-background p-4 rounded-md border border-border dark:border-dark-border">
                    <h4 className="font-semibold text-text-primary dark:text-dark-text-primary mb-2">{t('authStatus')}</h4>
                    {settings.apiVersion === 'v0.9' ? (
                        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            {ICONS.shieldCheck}
                            <div>
                                <p className="text-sm font-semibold">{t('authNoTokenRequired') || 'مصادق عليه (لا يتطلب توكن)'}</p>
                            </div>
                        </div>
                    ) : isAuthenticated ? (
                        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            {ICONS.shieldCheck}
                            <div>
                                <p className="text-sm font-semibold">{t('authSuccess')}</p>
                                <p className="text-xs">{t('tokenValidUntil')} {settings.tokenExpiry ? new Date(settings.tokenExpiry).toLocaleString(language) : ''}</p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-yellow-600 dark:text-yellow-400">{statusMessage || t('notAuthenticated')}</p>
                    )}
                    {authError && <p className="text-sm text-red-500 mt-2">Authentication failed. Check credentials.</p>}
                </div>

                                                {settings.apiVersion !== 'v0.9' && (
                                                    <Button onClick={handleValidateClick} disabled={authLoading || !settings.clientId || !settings.clientSecret}>
                                                            {authLoading ? 'Validating...' : 'Validate & Fetch Data'}
                                                    </Button>
                                                )}
                                                {/* Show validation result */}
                                                {validateResult && (
                                                    <div className="mt-4">
                                                        {validateResult.success ? (
                                                            <div className="text-green-600">
                                                                <div>Company validated successfully.</div>
                                                                {validateResult.companyProfile && (
                                                                    <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">{JSON.stringify(validateResult.companyProfile, null, 2)}</pre>
                                                                )}
                                                                {validateResult.invoices && (
                                                                    <div>Invoices fetched: {validateResult.invoices.length}</div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div className="text-red-600">{validateResult.error || 'Validation failed.'}</div>
                                                        )}
                                                    </div>
                                                )}
            </div>
        );
      case 'users':
        return (
            <div className="space-y-6 animate-fade-in-up">
                 <div>
                    <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-1">{t('userManagement')}</h3>
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary">Manage user accounts and permissions.</p>
                </div>
                <div className='text-right'>
                    <Button icon={ICONS.add} onClick={() => setIsAddUserModalOpen(true)}>{t('addUser')}</Button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary">
                        <thead className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase bg-background dark:bg-dark-background">
                            <tr>
                                <th scope="col" className="px-6 py-3">{t('userName')}</th>
                                <th scope="col" className="px-6 py-3">{t('userEmail')}</th>
                                <th scope="col" className="px-6 py-3">{t('userRole')}</th>
                                <th scope="col" className="px-6 py-3">{t('userLastActive')}</th>
                                <th scope="col" className="px-6 py-3 text-center">{t('actions')}</th>
                            </tr>
                        </thead>
                         <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="border-b border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-background">
                                    <th scope="row" className="px-6 py-4 font-medium text-text-primary dark:text-dark-text-primary whitespace-nowrap">{user.name}</th>
                                    <td className="px-6 py-4">{user.email}</td>
                                    <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                                    <td className="px-6 py-4">{new Date(user.lastActive).toLocaleDateString(language)}</td>
                                    <td className="px-6 py-4 text-center">...</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
      case 'license':
        return (
            <div className="space-y-6 animate-fade-in-up">
                 <div>
                    <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-1">{t('license')}</h3>
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary">View your current license status and activate the product.</p>
                </div>
                <div className="bg-background dark:bg-dark-background p-4 rounded-md border border-border dark:border-dark-border">
                    <h4 className="font-semibold text-text-primary dark:text-dark-text-primary mb-2">{t('licenseStatus')}</h4>
                    {license.status === 'full' ? (
                        <p className="text-green-600 dark:text-green-400 font-semibold">{t('full')}</p>
                    ) : (
                         <p className="text-yellow-600 dark:text-yellow-400 font-semibold">{t('trial')}</p>
                    )}
                </div>
                {license.status === 'trial' && (
                    <Button onClick={onActivate}>
                        {t('activateLicense')}
                    </Button>
                )}
            </div>
        );
      case 'profile':
      default:
        return (
          <div className="space-y-6 animate-fade-in-up">
            <div>
                <h3 className="text-lg font-semibold text-text-primary dark:text-dark-text-primary mb-1">{t('companyProfile')}</h3>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary">Update your company's profile information.</p>
            </div>
            <Input id="nameEn" name="nameEn" label={t('companyName')} value={companyProfile.nameEn} onChange={handleProfileChange} />
            <Input id="nameAr" name="nameAr" label={t('companyNameAr')} value={companyProfile.nameAr} onChange={handleProfileChange} />
            <Input id="taxId" name="taxId" label={t('taxIdNumber')} value={companyProfile.taxId} onChange={handleProfileChange} />
            <Input id="regNum" name="regNum" label={t('commercialRegNumber')} value={companyProfile.regNum} onChange={handleProfileChange} />
             <div className="flex justify-end items-center gap-4 pt-6 mt-6 border-t border-border dark:border-dark-border">
                {profileSaveStatus && <p className="text-sm text-green-600 dark:text-green-400 animate-fade-in-up">{profileSaveStatus}</p>}
                <Button variant="primary" onClick={handleProfileSave}>{t('saveChanges')}</Button>
            </div>
          </div>
        );
    }
  };

  return (
    <>
    <div className="w-full animate-fade-in-up">
        <div className="bg-surface dark:bg-dark-surface rounded-lg border border-border dark:border-dark-border">
            <div className="flex border-b border-border dark:border-dark-border overflow-x-auto">
                <TabButton
                    id="profile"
                    label={t('companyProfile')}
                    icon={ICONS.officeBuilding}
                    isActive={activeTab === 'profile'}
                    onClick={() => setActiveTab('profile')}
                />
                <TabButton
                    id="tax"
                    label={t('taxSettings')}
                    icon={ICONS.receiptTax}
                    isActive={activeTab === 'tax'}
                    onClick={() => setActiveTab('tax')}
                />
                <TabButton
                    id="users"
                    label={t('users')}
                    icon={ICONS.users}
                    isActive={activeTab === 'users'}
                    onClick={() => setActiveTab('users')}
                />
                <TabButton
                    id="license"
                    label={t('license')}
                    icon={ICONS.key}
                    isActive={activeTab === 'license'}
                    onClick={() => setActiveTab('license')}
                />
            </div>
            <div className="p-6">
                {renderTabContent()}
            </div>
        </div>
    </div>
    <AddUserModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onAddUser={handleAddNewUser}
    />
    </>
  );
};

interface TabButtonProps {
    id: SettingsTab;
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}
const TabButton: React.FC<TabButtonProps> = ({ id, label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors flex-shrink-0 ${
            isActive
                ? 'border-primary text-primary'
                : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-primary dark:hover:text-dark-text-primary'
        }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

interface RadioOptionProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}
const RadioOption: React.FC<RadioOptionProps> = ({id, label, ...props}) => (
    <div className="flex items-center">
        <input type="radio" id={id} {...props} className="h-4 w-4 text-primary bg-background dark:bg-dark-background border-border dark:border-dark-border focus:ring-primary" />
        <label htmlFor={id} className="ltr:ml-2 rtl:mr-2 block text-sm text-text-primary dark:text-dark-text-primary">{label}</label>
    </div>
);


export default SettingsPage;