import { createTheme, alpha } from '@mui/material/styles';
import { PaletteOptions, ThemeOptions } from '@mui/material';

export interface CustomThemeOptions {
  name: string;
  palette: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    error: string;
    warning: string;
    success: string;
    info: string;
  };
  typography?: {
    fontFamily: string;
    fontSize: number;
  };
  spacing?: number;
  borderRadius?: number;
  direction?: 'rtl' | 'ltr';
}

export const defaultThemeOptions: CustomThemeOptions = {
  name: 'default',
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
  typography: {
    fontFamily: '"IBM Plex Sans Arabic", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 14,
  },
  spacing: 8,
  borderRadius: 4,
  direction: 'rtl',
};

/**
 * إنشاء سمة مخصصة
 */
export function createCustomTheme(options: Partial<CustomThemeOptions> = {}): ThemeOptions {
  const mergedOptions = {
    ...defaultThemeOptions,
    ...options,
    palette: {
      ...defaultThemeOptions.palette,
      ...options.palette,
    },
    typography: {
      ...defaultThemeOptions.typography,
      ...options.typography,
    },
  };

  const { palette, typography, spacing, borderRadius, direction } = mergedOptions;

  const generatePalette = (mainColor: string): PaletteOptions => ({
    light: alpha(mainColor, 0.8),
    main: mainColor,
    dark: alpha(mainColor, 1.2),
    contrastText: '#ffffff',
  });

  return createTheme({
    direction,
    palette: {
      mode: 'light',
      primary: generatePalette(palette.primary),
      secondary: generatePalette(palette.secondary),
      error: generatePalette(palette.error),
      warning: generatePalette(palette.warning),
      success: generatePalette(palette.success),
      info: generatePalette(palette.info),
      background: {
        default: palette.background,
        paper: palette.surface,
      },
      text: {
        primary: alpha(palette.text, 0.87),
        secondary: alpha(palette.text, 0.6),
        disabled: alpha(palette.text, 0.38),
      },
    },
    typography: {
      fontFamily: typography?.fontFamily,
      fontSize: typography?.fontSize,
      h1: {
        fontSize: '2.5rem',
        fontWeight: 500,
      },
      h2: {
        fontSize: '2rem',
        fontWeight: 500,
      },
      h3: {
        fontSize: '1.75rem',
        fontWeight: 500,
      },
      h4: {
        fontSize: '1.5rem',
        fontWeight: 500,
      },
      h5: {
        fontSize: '1.25rem',
        fontWeight: 500,
      },
      h6: {
        fontSize: '1rem',
        fontWeight: 500,
      },
    },
    spacing,
    shape: {
      borderRadius,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: borderRadius,
            textTransform: 'none',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          rounded: {
            borderRadius: borderRadius,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: borderRadius,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: borderRadius,
          },
        },
      },
    },
  });
}