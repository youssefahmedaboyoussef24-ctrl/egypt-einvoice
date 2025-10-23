import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { createCustomTheme, CustomThemeOptions } from './themeCreator';

// السمات المدمجة
export const builtinThemes: Record<string, CustomThemeOptions> = {
  light: {
    name: 'light',
    palette: {
      primary: '#1976d2',
      secondary: '#dc004e',
      background: '#f5f5f5',
      surface: '#ffffff',
      text: '#000000',
      error: '#f44336',
      warning: '#ff9800',
      success: '#4caf50',
      info: '#2196f3',
    },
  },
  dark: {
    name: 'dark',
    palette: {
      primary: '#90caf9',
      secondary: '#f48fb1',
      background: '#121212',
      surface: '#1e1e1e',
      text: '#ffffff',
      error: '#f44336',
      warning: '#ff9800',
      success: '#4caf50',
      info: '#2196f3',
    },
  },
  classic: {
    name: 'classic',
    palette: {
      primary: '#2E7D32',
      secondary: '#C2185B',
      background: '#F8F9FA',
      surface: '#ffffff',
      text: '#212121',
      error: '#d32f2f',
      warning: '#ed6c02',
      success: '#2e7d32',
      info: '#0288d1',
    },
  },
};

interface ThemeContextValue {
  currentTheme: string;
  setTheme: (themeName: string) => void;
  customizeTheme: (options: Partial<CustomThemeOptions>) => void;
  addCustomTheme: (name: string, options: CustomThemeOptions) => void;
  deleteCustomTheme: (name: string) => void;
  availableThemes: string[];
  getThemeOptions: (themeName: string) => CustomThemeOptions | undefined;
}

const ThemeContext = createContext<ThemeContextValue>({
  currentTheme: 'light',
  setTheme: () => {},
  customizeTheme: () => {},
  addCustomTheme: () => {},
  deleteCustomTheme: () => {},
  availableThemes: [],
  getThemeOptions: () => undefined,
});

export const useThemeCustomization = () => useContext(ThemeContext);

interface ThemeCustomizationProviderProps {
  children: React.ReactNode;
  defaultTheme?: string;
}

const STORAGE_KEY = 'app-theme-settings';
const CUSTOM_THEMES_KEY = 'app-custom-themes';

export const ThemeCustomizationProvider: React.FC<ThemeCustomizationProviderProps> = ({
  children,
  defaultTheme = 'light',
}) => {
  const [currentTheme, setCurrentTheme] = useState(defaultTheme);
  const [customThemes, setCustomThemes] = useState<Record<string, CustomThemeOptions>>({});
  const [themeInstance, setThemeInstance] = useState(() =>
    createCustomTheme(builtinThemes[defaultTheme])
  );

  // تحميل الإعدادات المحفوظة
  useEffect(() => {
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    const savedCustomThemes = localStorage.getItem(CUSTOM_THEMES_KEY);

    if (savedTheme) {
      setCurrentTheme(savedTheme);
    }

    if (savedCustomThemes) {
      try {
        setCustomThemes(JSON.parse(savedCustomThemes));
      } catch (error) {
        console.error('Error loading custom themes:', error);
      }
    }
  }, []);

  // حفظ الإعدادات عند تغييرها
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
  }, [customThemes]);

  // تغيير السمة
  const setTheme = useCallback((themeName: string) => {
    const themeOptions = builtinThemes[themeName] || customThemes[themeName];
    if (themeOptions) {
      setCurrentTheme(themeName);
      setThemeInstance(createCustomTheme(themeOptions));
    }
  }, [customThemes]);

  // تخصيص السمة الحالية
  const customizeTheme = useCallback((options: Partial<CustomThemeOptions>) => {
    const currentOptions = builtinThemes[currentTheme] || customThemes[currentTheme];
    const newOptions = {
      ...currentOptions,
      ...options,
      palette: {
        ...currentOptions.palette,
        ...options.palette,
      },
    };
    setThemeInstance(createCustomTheme(newOptions));
  }, [currentTheme, customThemes]);

  // إضافة سمة مخصصة
  const addCustomTheme = useCallback((name: string, options: CustomThemeOptions) => {
    setCustomThemes((prev) => ({
      ...prev,
      [name]: options,
    }));
  }, []);

  // حذف سمة مخصصة
  const deleteCustomTheme = useCallback((name: string) => {
    if (currentTheme === name) {
      setTheme('light');
    }
    setCustomThemes((prev) => {
      const newThemes = { ...prev };
      delete newThemes[name];
      return newThemes;
    });
  }, [currentTheme, setTheme]);

  // الحصول على قائمة السمات المتاحة
  const availableThemes = [...Object.keys(builtinThemes), ...Object.keys(customThemes)];

  // الحصول على خيارات سمة معينة
  const getThemeOptions = useCallback(
    (themeName: string) => builtinThemes[themeName] || customThemes[themeName],
    [customThemes]
  );

  const value = {
    currentTheme,
    setTheme,
    customizeTheme,
    addCustomTheme,
    deleteCustomTheme,
    availableThemes,
    getThemeOptions,
  };

  return (
    <ThemeContext.Provider value={value}>
      <ThemeProvider theme={themeInstance}>{children}</ThemeProvider>
    </ThemeContext.Provider>
  );
};