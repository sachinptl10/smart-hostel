import { useColorScheme } from 'react-native';

export const lightColors = {
  isDark: false,
  // Brand & Header Gradient (Royal Indigo-Sapphire)
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#6366F1',
  headerGradientStart: '#312E81',
  headerGradientEnd: '#4F46E5',
  accent: '#4F46E5',
  accentLight: '#EEF2FF',

  // Role indicators
  roleStudent: '#4F46E5',
  roleAdmin: '#7C3AED',
  roleMaintenance: '#D97706',

  // Semantic status colors (WCAG contrast-compliant)
  success: '#059669',
  successText: '#047857',
  successLight: '#D1FAE5',
  warning: '#D97706',
  warningText: '#B45309',
  warningLight: '#FEF3C7',
  danger: '#E11D48',
  dangerText: '#BE123C',
  dangerLight: '#FFE4E6',
  info: '#0284C7',
  infoText: '#0369A1',
  infoLight: '#E0F2FE',

  // Neutrals & Surfaces (subtle cool tint so white cards pop)
  background: '#F5F7FF',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2FF',
  card: '#FFFFFF',
  border: '#E0E7FF',
  borderDark: '#C7D2FE',
  skeleton: '#E0E7FF',
  skeletonHighlight: '#EEF2FF',

  // Text
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverted: '#FFFFFF',

  // Overlay
  overlay: 'rgba(15, 23, 42, 0.5)',
};

export const darkColors = {
  isDark: true,
  primary: '#6366F1',
  primaryDark: '#312E81',
  primaryLight: '#818CF8',
  headerGradientStart: '#0F172A',
  headerGradientEnd: '#312E81',
  accent: '#6366F1',
  accentLight: '#1E1B4B',

  roleStudent: '#6366F1',
  roleAdmin: '#8B5CF6',
  roleMaintenance: '#F59E0B',

  success: '#10B981',
  successText: '#34D399',
  successLight: 'rgba(16, 185, 129, 0.16)',
  warning: '#F59E0B',
  warningText: '#FBBF24',
  warningLight: 'rgba(245, 158, 11, 0.16)',
  danger: '#F43F5E',
  dangerText: '#FB7185',
  dangerLight: 'rgba(244, 63, 94, 0.16)',
  info: '#38BDF8',
  infoText: '#38BDF8',
  infoLight: 'rgba(56, 189, 248, 0.16)',

  background: '#090D1A',
  surface: '#131B2E',
  surfaceAlt: '#1E293B',
  card: '#131B2E',
  border: '#253252',
  borderDark: '#334155',
  skeleton: '#1E293B',
  skeletonHighlight: '#2B3B55',

  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textInverted: '#FFFFFF',

  overlay: 'rgba(2, 6, 23, 0.72)',
};

export const useThemeColors = () => {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkColors : lightColors;
};

// Backwards-compatible static exports for shared modules
export const colors = lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const typography = {
  fontSizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    title: 32,
  },
  fontWeights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};
