import React from 'react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  tooltip?: string;
}

const IconButton: React.FC<IconButtonProps> = ({ children, tooltip, className, ...props }) => {
  const baseClasses = "p-1.5 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-border dark:hover:bg-dark-border hover:text-text-primary dark:hover:text-dark-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary relative group";

  return (
    <button className={`${baseClasses} ${className}`} {...props}>
      {children}
      {tooltip && (
        <span className="absolute bottom-full mb-2 ltr:left-1/2 ltr:-translate-x-1/2 rtl:right-1/2 rtl:translate-x-1/2 w-max bg-dark-background text-dark-text-primary dark:bg-gray-100 dark:text-gray-800 text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-dark-border dark:border-border shadow-lg">
          {tooltip}
        </span>
      )}
    </button>
  );
};

export default IconButton;