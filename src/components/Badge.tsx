import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  colorScheme?: 'green' | 'blue' | 'yellow' | 'red' | 'gray';
}

const Badge: React.FC<BadgeProps> = ({ children, colorScheme = 'gray' }) => {
  const colorClasses = {
    green: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
    gray: 'bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300',
  };

  const baseClasses = "px-2.5 py-0.5 text-xs font-semibold rounded-full inline-block";

  return (
    <span className={`${baseClasses} ${colorClasses[colorScheme]}`}>
      {children}
    </span>
  );
};

export default Badge;