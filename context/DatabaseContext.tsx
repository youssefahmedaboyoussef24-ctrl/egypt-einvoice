import React, { createContext, useContext, useCallback } from 'react';

interface DatabaseContextType {
  query: (sql: string, params?: any[]) => Promise<any>;
  isConnected: boolean;
  currentDatabase: string | null;
  connect: (databasePath: string) => Promise<void>;
  disconnect: () => Promise<void>;
  clearData: () => void;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = React.useState(false);
  const [currentDatabase, setCurrentDatabase] = React.useState<string | null>(null);

  const query = useCallback(async (sql: string, params?: any[]) => {
    try {
      if (!isConnected) {
        throw new Error('Database is not connected');
      }
      const response = await window.api.invokeMain('db-query', { sql, params });
      if (!response.success) {
        throw new Error(response.error);
      }
      return Array.isArray(response.data) ? response.data : [response.data];
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }, [isConnected]);

  const connect = useCallback(async (databasePath: string) => {
    try {
      // Disconnect if already connected
      if (isConnected) {
        await disconnect();
      }
      
      // Connect to new database
      await window.api.invokeMain('db-connect', { path: databasePath });
      setCurrentDatabase(databasePath);
      setIsConnected(true);
      
      // Clear all application state
      clearData();
    } catch (error) {
      console.error('Database connection error:', error);
      throw error;
    }
  }, [isConnected]);

  const disconnect = useCallback(async () => {
    try {
      await window.api.invokeMain('db-disconnect');
      setCurrentDatabase(null);
      setIsConnected(false);
      clearData();
    } catch (error) {
      console.error('Database disconnection error:', error);
      throw error;
    }
  }, []);

  const clearData = useCallback(() => {
    // Clear local storage
    window.localStorage.removeItem('appState');
    window.sessionStorage.clear();
    
    // Dispatch event to notify components to clear their state
    window.dispatchEvent(new CustomEvent('clearAppData'));
  }, []);

  return (
    <DatabaseContext.Provider value={{
      query,
      isConnected,
      currentDatabase,
      connect,
      disconnect,
      clearData
    }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}