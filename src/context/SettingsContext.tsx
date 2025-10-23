
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { ETASettings } from '../types';

interface SettingsContextType {
  settings: ETASettings;
  updateSettings: (newSettings: Partial<ETASettings>) => void;
  clearSettings: () => void;
  isAuthenticated: boolean;
  handleAuthenticate: () => Promise<boolean>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const getInitialSettings = (): ETASettings => {
    try {
        const item = window.localStorage.getItem('etaSettings');
        if (item) {
            const parsed = JSON.parse(item);
            // Basic validation
            if (parsed.clientId !== undefined && parsed.apiVersion !== undefined) {
                 return parsed;
            }
        }
    } catch (error) {
        console.error("Error reading settings from localStorage", error);
    }
    // Return default settings if nothing in localStorage or if data is corrupt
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
    
    // Persist settings to localStorage whenever they change
    useEffect(() => {
        try {
            window.localStorage.setItem('etaSettings', JSON.stringify(settings));
        } catch (error) {
            console.error("Error saving settings to localStorage", error);
        }
    }, [settings]);

    const isAuthenticated = !!settings.token && !!settings.tokenExpiry && new Date(settings.tokenExpiry) > new Date();

    const updateSettings = (newSettings: Partial<ETASettings>) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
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
    
    const clearSettings = () => {
        window.localStorage.removeItem('etaSettings');
        setSettings(getInitialSettings());
    };

    const value = {
        settings,
        isAuthenticated,
        updateSettings,
        handleAuthenticate,
        clearSettings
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