import { useState, useEffect } from 'react';
import { useDatabase } from '../context/DatabaseContext';

export function useDataState<T>(key: string, initialState: T) {
  const { isConnected, currentDatabase } = useDatabase();
  const [data, setData] = useState<T>(initialState);

  // Reset data when database connection changes
  useEffect(() => {
    setData(initialState);
  }, [currentDatabase, initialState]);

  // Only allow setting data if connected to database
  const setDataSafe = (newData: T | ((prev: T) => T)) => {
    if (isConnected) {
      setData(newData);
    }
  };

  return [data, setDataSafe] as const;
}

export function useDatabaseData<T>(
  sqlQuery: string,
  params?: any[],
  dependencies: any[] = []
) {
  const { isConnected, currentDatabase } = useDatabase();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Reset state when database changes
    setData(null);
    setError(null);

    if (!isConnected) {
      return;
    }

    let mounted = true;
    setLoading(true);

    query(sqlQuery, params)
      .then((result) => {
        if (mounted) {
          setData(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err);
          setData(null);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [currentDatabase, isConnected, ...dependencies]);

  return { data, loading, error };
}