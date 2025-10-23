import React, { useState } from 'react';
import { Company, User, DashboardModule } from '../types';
import { useLocalization } from '../context/LocalizationContext';
import { ICONS } from '../constants';

interface SidebarProps {
  company: Company;
  user: User;
  onLogout: () => void;
  activeModule: DashboardModule;
  onSelectModule: (module: DashboardModule) => void;
}

interface NavItem {
    id: DashboardModule;
    label: string;
    icon: React.ReactNode;
    children?: NavItem[];
}

const Sidebar: React.FC<SidebarProps> = ({ company, user, onLogout, activeModule, onSelectModule }) => {
  const { t } = useLocalization();
  const [openSections, setOpenSections] = useState<string[]>(['sales']);

  const navItems: NavItem[] = [
    { id: 'dashboard', label: t('dashboard'), icon: ICONS.dashboard },
    { 
        id: 'sales', 
        label: t('sales'), 
        icon: ICONS.sales,
        children: [
            { id: 'invoices', label: t('invoices'), icon: ICONS.invoices },
            { id: 'products', label: t('products'), icon: ICONS.products },
        ]
    },
    { id: 'purchases', label: t('purchases'), icon: ICONS.purchases },
    { id: 'accounts', label: t('accounts'), icon: ICONS.library },
    { id: 'reports', label: t('reports'), icon: ICONS.reports },
    { id: 'archive', label: t('archive'), icon: ICONS.archive },
    { id: 'settings', label: t('settings'), icon: ICONS.settings },
  ];
  
  const toggleSection = (id: string) => {
      setOpenSections(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  }

  const renderNavItem = (item: NavItem) => {
      const isActive = activeModule === item.id;
      const isSectionOpen = openSections.includes(item.id);
      
      const hoverClasses = "hover:bg-gray-100 dark:hover:bg-dark-border hover:text-text-primary dark:hover:text-dark-text-primary";
      const textClasses = "text-text-secondary dark:text-dark-text-secondary";

      if (item.children) {
          return (
              <div key={item.id}>
                  <button
                      onClick={() => toggleSection(item.id)}
                      className={`w-full flex items-center justify-between p-2 rounded-md text-sm font-medium transition-colors ${textClasses} ${hoverClasses}`}
                  >
                      <div className="flex items-center gap-3">
                        {item.icon}
                        <span>{item.label}</span>
                      </div>
                      <svg className={`w-4 h-4 transition-transform ${isSectionOpen ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                  {isSectionOpen && (
                      <ul className="pl-6 mt-1 space-y-1">
                          {item.children.map(child => (
                            <li key={child.id}>
                                <a href="#" onClick={(e) => { e.preventDefault(); onSelectModule(child.id); }}
                                    className={`flex items-center gap-3 p-2 rounded-md text-sm font-medium transition-colors ${
                                        activeModule === child.id
                                            ? 'bg-primary text-white'
                                            : `${textClasses} ${hoverClasses}`
                                    }`}
                                >
                                    {child.icon}
                                    <span>{child.label}</span>
                                </a>
                            </li>
                          ))}
                      </ul>
                  )}
              </div>
          );
      }

      return (
        <li key={item.id}>
          <a href="#" onClick={(e) => { e.preventDefault(); onSelectModule(item.id); }}
            className={`flex items-center gap-3 p-2 rounded-md text-sm font-medium transition-colors ${
              isActive ? 'bg-primary text-white' : `${textClasses} ${hoverClasses}`
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </a>
        </li>
      );
  };


  return (
    <aside className="w-64 bg-surface dark:bg-dark-surface border-r rtl:border-r-0 rtl:border-l border-border dark:border-dark-border flex flex-col h-screen flex-shrink-0">
      <div className="p-4 border-b border-border dark:border-dark-border flex items-center gap-3">
        <div className="w-10 h-10 bg-background dark:bg-dark-background rounded-full flex items-center justify-center text-primary flex-shrink-0">
          {ICONS.building}
        </div>
        <div className="overflow-hidden">
            <h2 className="font-bold text-text-primary dark:text-dark-text-primary text-sm whitespace-nowrap overflow-hidden text-ellipsis">{company.name}</h2>
            <p className="text-xs text-text-secondary dark:text-dark-text-secondary">{user.username}</p>
        </div>
      </div>
      <nav className="flex-grow p-4">
        <ul className="space-y-2">
          {navItems.map(renderNavItem)}
        </ul>
      </nav>
      <div className="p-4 border-t border-border dark:border-dark-border">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 p-2 rounded-md text-sm font-medium text-text-secondary dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-dark-border hover:text-text-primary dark:hover:text-dark-text-primary transition-colors"
        >
          {ICONS.logout}
          <span>{t('logout')}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;