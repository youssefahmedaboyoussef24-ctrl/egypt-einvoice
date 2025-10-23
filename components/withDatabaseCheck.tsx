import React from 'react';
import { useDatabase } from '../context/DatabaseContext';

export function withDatabaseCheck<P extends object>(
  WrappedComponent: React.ComponentType<P>
) {
  return function DatabaseCheckedComponent(props: P) {
    const { isConnected, currentDatabase } = useDatabase();

    if (!isConnected) {
      return (
        <div className="p-4 text-center">
          <p className="text-lg text-gray-600">
            يرجى الاتصال بقاعدة بيانات للمتابعة
          </p>
        </div>
      );
    }

    return <WrappedComponent {...props} />;
  };
}