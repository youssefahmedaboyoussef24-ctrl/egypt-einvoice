import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'error' | 'warning' | 'default';
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default' }) => {
  const variantClasses = {
    success: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300',
    error: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300',
    default: 'bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300',
  };

  const baseClasses = "px-2.5 py-0.5 text-xs font-semibold rounded-full inline-block";

  return (
    <span className={`${baseClasses} ${variantClasses[variant]}`}>
      {children}
    </span>
  );
};

export default Badge;