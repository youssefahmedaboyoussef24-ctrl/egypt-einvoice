import React, { useState } from 'react';
import { useDatabase } from '../context/DatabaseContext';
import { Button } from './Button';
import { Input } from './Input';

export function DatabaseConnectionManager() {
  const { isConnected, currentDatabase, connect, disconnect } = useDatabase();
  const [databasePath, setDatabasePath] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    try {
      setLoading(true);
      setError('');
      await connect(databasePath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الاتصال بقاعدة البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      setLoading(true);
      setError('');
      await disconnect();
      setDatabasePath('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل قطع الاتصال بقاعدة البيانات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">إدارة اتصال قاعدة البيانات</h2>
      
      {isConnected ? (
        <div>
          <p className="mb-4">
            متصل بقاعدة البيانات: <span className="font-bold">{currentDatabase}</span>
          </p>
          <Button
            variant="danger"
            onClick={handleDisconnect}
            disabled={loading}
          >
            {loading ? 'جاري قطع الاتصال...' : 'قطع الاتصال'}
          </Button>
        </div>
      ) : (
        <div>
          <div className="mb-4">
            <Input
              label="مسار قاعدة البيانات"
              value={databasePath}
              onChange={(e) => setDatabasePath(e.target.value)}
              placeholder="أدخل مسار قاعدة البيانات"
              disabled={loading}
            />
          </div>
          <Button
            variant="primary"
            onClick={handleConnect}
            disabled={!databasePath || loading}
          >
            {loading ? 'جاري الاتصال...' : 'اتصال'}
          </Button>
        </div>
      )}

      {error && (
        <p className="mt-4 text-red-600">{error}</p>
      )}
    </div>
  );
}