import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { ICONS } from '../constants';

const ThemeSwitcher: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-surface dark:hover:bg-dark-surface hover:text-text-primary dark:hover:text-dark-text-primary transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'light' ? ICONS.moon : ICONS.sun}
    </button>
  );
};

export default ThemeSwitcher;
