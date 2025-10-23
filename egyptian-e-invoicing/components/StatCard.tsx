import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  change?: string;
  changeType?: 'increase' | 'decrease';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, change, changeType }) => {
  const changeColor = changeType === 'increase' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

  return (
    <div className="bg-surface dark:bg-dark-surface p-6 rounded-lg border border-border dark:border-dark-border flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <p className="text-sm text-text-secondary dark:text-dark-text-secondary font-medium">{title}</p>
          <p className="text-2xl font-bold text-text-primary dark:text-dark-text-primary mt-1">{value}</p>
        </div>
        <div className="p-3 bg-background dark:bg-dark-background rounded-full text-primary">
          {icon}
        </div>
      </div>
      {change && (
        <p className={`text-xs mt-4 ${changeType ? changeColor : 'text-text-secondary dark:text-dark-text-secondary'}`}>
          {change}
        </p>
      )}
    </div>
  );
};

export default StatCard;