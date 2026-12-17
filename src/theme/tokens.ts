export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  secondary: string;
  border: string;
  danger: string;
  success: string;
  warning: string;
  badgeBg: string;
  cardShadow: string;
}

export interface AppTheme {
  mode: 'light' | 'dark';
  colors: ThemeColors;
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    full: number;
  };
  typography: {
    h1: number;
    h2: number;
    h3: number;
    body: number;
    caption: number;
  };
}

const SHARED_METRICS = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 18,
    full: 999,
  },
  typography: {
    h1: 26,
    h2: 20,
    h3: 17,
    body: 15,
    caption: 12,
  },
};

export const LIGHT_THEME: AppTheme = {
  mode: 'light',
  colors: {
    background: '#FAF8F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F3EFEA',
    text: '#1F2937',
    textMuted: '#6B7280',
    primary: '#EA580C',
    primaryText: '#FFFFFF',
    secondary: '#0F766E',
    border: '#E5E7EB',
    danger: '#DC2626',
    success: '#16A34A',
    warning: '#D97706',
    badgeBg: '#FFEDD5',
    cardShadow: '#000000',
  },
  ...SHARED_METRICS,
};

export const DARK_THEME: AppTheme = {
  mode: 'dark',
  colors: {
    background: '#111827',
    surface: '#1F2937',
    surfaceAlt: '#283548',
    text: '#F9FAFB',
    textMuted: '#9CA3AF',
    primary: '#FB923C',
    primaryText: '#111827',
    secondary: '#2DD4BF',
    border: '#374151',
    danger: '#F87171',
    success: '#4ADE80',
    warning: '#FBBF24',
    badgeBg: '#431407',
    cardShadow: '#000000',
  },
  ...SHARED_METRICS,
};
