import { useColorScheme } from 'react-native';

export const lightColors = {
  isDark: false,
  // Brand & Header Gradient
  primary: '#2563EB',
  primaryDark: '#1E3A8A',
  primaryLight: '#3B82F6',
  headerGradientStart: '#1E3A8A',
  headerGradientEnd: '#2563EB',
  accent: '#2563EB',
  accentLight: '#EFF6FF',

  // Role indicators
  roleStudent: '#2563EB',
  roleAdmin: '#7C3AED',
  roleMaintenance: '#D97706',

  // Semantic status colors (WCAG contrast-compliant)
  success: '#10B981',
  successText: '#047857',
  successLight: '#ECFDF5',
  warning: '#F59E0B',
  warningText: '#B45309',
  warningLight: '#FFFBEB',
  danger: '#EF4444',
  dangerText: '#B91C1C',
  dangerLight: '#FEF2F2',
  info: '#0EA5E9',
  infoText: '#0369A1',
  infoLight: '#E0F2FE',

  // Neutrals & Surfaces
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  card: '#FFFFFF',
  border: '#E2E8F0',
  borderDark: '#CBD5E1',
  skeleton: '#E2E8F0',
  skeletonHighlight: '#F1F5F9',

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
  primary: '#3B82F6',
  primaryDark: '#1E3A8A',
  primaryLight: '#60A5FA',
  headerGradientStart: '#0F172A',
  headerGradientEnd: '#1E3A8A',
  accent: '#3B82F6',
  accentLight: '#1E293B',

  roleStudent: '#3B82F6',
  roleAdmin: '#8B5CF6',
  roleMaintenance: '#F59E0B',

  success: '#10B981',
  successText: '#34D399',
  successLight: 'rgba(16, 185, 129, 0.16)',
  warning: '#F59E0B',
  warningText: '#FBBF24',
  warningLight: 'rgba(245, 158, 11, 0.16)',
  danger: '#EF4444',
  dangerText: '#F87171',
  dangerLight: 'rgba(239, 68, 68, 0.16)',
  info: '#38BDF8',
  infoText: '#38BDF8',
  infoLight: 'rgba(56, 189, 248, 0.16)',

  background: '#0B1120',
  surface: '#151E32',
  surfaceAlt: '#1E293B',
  card: '#151E32',
  border: '#26334D',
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
