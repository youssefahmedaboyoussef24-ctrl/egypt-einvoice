
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { ETASettings, SettingsContextType } from '../types';

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const getInitialSettings = async (companyId?: string): Promise<ETASettings> => {
    // جلب إعدادات الضرائب من قاعدة بيانات الشركة عبر IPC
    if (window.api && window.api.invokeMain && companyId) {
        const result = await window.api.invokeMain('get-company-tax-settings', { companyId });
        if (result && result.clientId !== undefined && result.apiVersion !== undefined) {
            return result;
        }
    }
    // Return default settings if nothing in DB
    return {
        clientId: '',
        clientSecret: '',
        token: null,
        tokenExpiry: null,
        apiVersion: 'v1.0',
    };
};


export const SettingsProvider: React.FC<{ children: ReactNode, activeCompanyId?: string }> = ({ children, activeCompanyId }) => {
    const [settings, setSettings] = useState<ETASettings>({
        clientId: '',
        clientSecret: '',
        token: null,
        tokenExpiry: null,
        apiVersion: 'v1.0',
    });

    // تحميل إعدادات الشركة عند تغيير الشركة
    useEffect(() => {
        if (activeCompanyId) {
            getInitialSettings(activeCompanyId).then(setSettings);
        } else {
            // تفريغ النموذج عند تسجيل الخروج
            setSettings({
                clientId: '',
                clientSecret: '',
                token: null,
                tokenExpiry: null,
                apiVersion: 'v1.0',
            });
        }
    }, [activeCompanyId]);

    const isAuthenticated = !!settings.token && !!settings.tokenExpiry && new Date(settings.tokenExpiry) > new Date();

    const updateSettings = (newSettings: Partial<ETASettings>) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
        // حفظ الإعدادات في قاعدة بيانات الشركة عبر IPC
        if (window.api && window.api.invokeMain && activeCompanyId) {
            window.api.invokeMain('set-company-tax-settings', { companyId: activeCompanyId, settings: { ...settings, ...newSettings } });
        }
    };

    const handleAuthenticate = async (): Promise<boolean> => {
        // Mock authentication process
        console.log("Authenticating with:", settings.clientId, settings.clientSecret);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network request

        if (settings.clientId === 'test_id' && settings.clientSecret === 'test_secret') {
            const expiryDate = new Date();
            expiryDate.setHours(expiryDate.getHours() + 1); // Token is valid for 1 hour
            
            updateSettings({
                token: `mock_token_${Date.now()}`,
                tokenExpiry: expiryDate.toISOString(),
            });
            return true;
        } else {
            updateSettings({
                token: null,
                tokenExpiry: null,
            });
            return false;
        }
    };
    
    const value = {
        settings,
        isAuthenticated,
        updateSettings,
        handleAuthenticate
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};