import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { License, LicenseContextType } from '../types';

const TRIAL_INVOICE_LIMIT = 5;
const VALID_LICENSE_KEY = "PRO-ACTIVATION-KEY-2024";

const LicenseContext = createContext<LicenseContextType | undefined>(undefined);

const getInitialLicense = (): License => {
    try {
        const item = window.localStorage.getItem('appLicense');
        if (item) {
            const parsed = JSON.parse(item);
            if (parsed.status && parsed.invoiceCount !== undefined) {
                 return parsed;
            }
        }
    } catch (error) {
        console.error("Error reading license from localStorage", error);
    }
    return {
        status: 'trial',
        invoiceCount: 0,
    };
};

export const LicenseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [license, setLicense] = useState<License>(getInitialLicense);
    
    useEffect(() => {
        try {
            window.localStorage.setItem('appLicense', JSON.stringify(license));
        } catch (error) {
            console.error("Error saving license to localStorage", error);
        }
    }, [license]);
    
    const activateLicense = (key: string): boolean => {
        if (key === VALID_LICENSE_KEY) {
            setLicense(prev => ({ ...prev, status: 'full' }));
            return true;
        }
        return false;
    };
    
    const incrementInvoiceCount = () => {
        if (license.status === 'trial') {
            setLicense(prev => ({ ...prev, invoiceCount: prev.invoiceCount + 1 }));
        }
    };
    
    const canSendInvoice = license.status === 'full' || license.invoiceCount < TRIAL_INVOICE_LIMIT;
    
    const value = {
        license,
        activateLicense,
        incrementInvoiceCount,
        canSendInvoice,
    };

    return (
        <LicenseContext.Provider value={value}>
            {children}
        </LicenseContext.Provider>
    );
};

export const useLicense = (): LicenseContextType => {
  const context = useContext(LicenseContext);
  if (!context) {
    throw new Error('useLicense must be used within a LicenseProvider');
  }
  return context;
};

export const TRIAL_LIMIT = TRIAL_INVOICE_LIMIT;
