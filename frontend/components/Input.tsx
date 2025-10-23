import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({ label, icon, id, className, ...props }) => {
  return (
    <div className="relative w-full">
      <label htmlFor={id} className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary mb-1">{label}</label>
      <div className="relative">
        {icon && <div className="absolute inset-y-0 ltr:left-0 rtl:right-0 flex items-center pl-3 rtl:pr-3 pointer-events-none text-text-secondary dark:text-dark-text-secondary">{icon}</div>}
        <input
          id={id}
          className={`w-full bg-background dark:bg-dark-background border border-border dark:border-dark-border rounded-md py-2 text-text-primary dark:text-dark-text-primary placeholder-text-secondary dark:placeholder-dark-text-secondary focus:ring-primary focus:border-primary ${icon ? 'ltr:pl-10 rtl:pr-10' : 'px-3'} ${className}`}
          {...props}
        />
      </div>
    </div>
  );
};

export default Input;