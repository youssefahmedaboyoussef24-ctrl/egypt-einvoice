
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { ETASettings } from '../types';

// Helper to call backend API via exposed electron preload
const callBackend = async (route: string, method = 'GET', body?: any) => {
    // Use (window as any) to avoid TS error in browser
    const w = window as any;
    if (w.electron && w.electron.invokeMain) {
        return await w.electron.invokeMain('api', { route, method, body });
    } else {
        // fallback for dev in browser
        return null;
    }
};

export interface SettingsContextType {
    settings: ETASettings;
    updateSettings: (newSettings: Partial<ETASettings>) => void;
    clearSettings: () => void;
    isAuthenticated: boolean;
    handleAuthenticate: () => Promise<boolean>;
    validateCompany: () => Promise<{ success: boolean; error?: string; message?: string; companyProfile?: any; invoices?: any[]; token?: string; tokenExpiry?: string; companyId?: string }>; 
    statusMessage?: string;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const getInitialSettings = (): ETASettings => {
    try {
        const item = window.localStorage.getItem('etaSettings');
        if (item) {
            const parsed = JSON.parse(item);
            if (parsed.clientId !== undefined && parsed.apiVersion !== undefined) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Error reading settings from localStorage", error);
    }
    return {
        clientId: '',
        clientSecret: '',
        token: null,
        tokenExpiry: null,
        apiVersion: 'v1.0',
    };
};


export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [settings, setSettings] = useState<ETASettings>(getInitialSettings);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [statusMessage, setStatusMessage] = useState<string>('');

    // Persist settings to localStorage whenever they change
    useEffect(() => {
        try {
            window.localStorage.setItem('etaSettings', JSON.stringify(settings));
        } catch (error) {
            console.error("Error saving settings to localStorage", error);
        }
    }, [settings]);

    // Check authentication status on settings/apiVersion change
    useEffect(() => {
        const checkStatus = async () => {
            console.log('ETA Auth useEffect', settings);
            if (settings.apiVersion === 'v0.9') {
                setIsAuthenticated(true);
                setStatusMessage('Authenticated (No token required)');
                setSettings(prev => ({ ...prev, token: null, tokenExpiry: null }));
                return;
            }
            // v1.0: check with backend
            try {
                const result = await callBackend('/eta/auth/status', 'POST', {
                    clientId: settings.clientId,
                    clientSecret: settings.clientSecret,
                });
                if (result && result.success) {
                    setIsAuthenticated(true);
                    setSettings(prev => ({ ...prev, token: result.token, tokenExpiry: result.tokenExpiry }));
                    setStatusMessage('Authenticated');
                } else {
                    setIsAuthenticated(false);
                    setStatusMessage('Not authenticated');
                }
            } catch (e) {
                setIsAuthenticated(false);
                setStatusMessage('Not authenticated');
            }
        };
        checkStatus();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settings.clientId, settings.clientSecret, settings.apiVersion]);

    const updateSettings = (newSettings: Partial<ETASettings>) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
    };

    // Authenticate and update status from backend
    const handleAuthenticate = async (): Promise<boolean> => {
        if (settings.apiVersion === 'v0.9') {
            setIsAuthenticated(true);
            setStatusMessage('Authenticated (No token required)');
            setSettings(prev => ({ ...prev, token: null, tokenExpiry: null }));
            return true;
        }
        try {
            const result = await callBackend('/eta/authenticate', 'POST', {
                clientId: settings.clientId,
                clientSecret: settings.clientSecret,
            });
            if (result && result.success) {
                setIsAuthenticated(true);
                setSettings(prev => ({ ...prev, token: result.token, tokenExpiry: result.tokenExpiry }));
                setStatusMessage('Authenticated');
                return true;
            } else {
                setIsAuthenticated(false);
                setStatusMessage('Authentication failed');
                setSettings(prev => ({ ...prev, token: null, tokenExpiry: null }));
                return false;
            }
        } catch (e) {
            setIsAuthenticated(false);
            setStatusMessage('Authentication failed');
            setSettings(prev => ({ ...prev, token: null, tokenExpiry: null }));
            return false;
        }
    };

    // Validate company (one-step: token, profile, invoices)
    const validateCompany = async () => {
        try {
            const result = await callBackend('/eta/validateCompany', 'POST', {
                clientId: settings.clientId,
                clientSecret: settings.clientSecret,
            });
            if (result && result.success) {
                setIsAuthenticated(true);
                setSettings(prev => ({ ...prev, token: result.token, tokenExpiry: result.tokenExpiry }));
                setStatusMessage('Company validated and invoices fetched successfully.');
                return result;
            } else {
                setIsAuthenticated(false);
                setStatusMessage(result?.error || 'Validation failed');
                return result;
            }
        } catch (e: any) {
            setIsAuthenticated(false);
            setStatusMessage('Validation failed');
            return { success: false, error: e?.message || 'Validation failed' };
        }
    };

    const clearSettings = () => {
        window.localStorage.removeItem('etaSettings');
        setSettings(getInitialSettings());
        setIsAuthenticated(false);
        setStatusMessage('');
    };

    const value = {
        settings,
        isAuthenticated,
        updateSettings,
        handleAuthenticate,
        validateCompany,
        clearSettings,
        statusMessage,
    } as SettingsContextType & { statusMessage: string };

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