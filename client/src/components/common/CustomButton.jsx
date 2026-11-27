import React from 'react';
import {
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../../constants/colors';
import AnimatedPressable from './AnimatedPressable';

const CustomButton = ({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'danger'
  loading = false,
  disabled = false,
  iconName,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const theme = useThemeColors();

  const getButtonStyle = () => {
    if (disabled || loading) {
      return {
        backgroundColor: theme.border,
        borderColor: theme.border,
      };
    }
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: theme.surfaceAlt,
          borderWidth: 1,
          borderColor: theme.border,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: theme.primary,
        };
      case 'danger':
        return styles.dangerButton;
      case 'primary':
      default:
        return { backgroundColor: theme.primary };
    }
  };

  const getTextStyle = () => {
    if (disabled) {
      return { color: theme.textMuted };
    }
    switch (variant) {
      case 'outline':
        return { color: theme.primary };
      case 'secondary':
        return { color: theme.textPrimary };
      default:
        return styles.primaryText;
    }
  };

  const getLoaderColor = () => {
    if (variant === 'outline') return theme.primary;
    if (variant === 'secondary') return theme.textPrimary;
    return '#FFFFFF';
  };

  return (
    <AnimatedPressable
      style={[styles.buttonBase, getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getLoaderColor()} />
      ) : (
        <View style={styles.contentRow}>
          {iconName ? (
            <Ionicons
              name={iconName}
              size={18}
              color={
                variant === 'outline'
                  ? theme.primary
                  : variant === 'secondary'
                  ? theme.textPrimary
                  : '#FFFFFF'
              }
              style={styles.icon}
            />
          ) : null}
          <Text style={[styles.textBase, getTextStyle(), textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  buttonBase: {
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  primaryButton: {
    backgroundColor: colors.primaryLight,
    shadowColor: colors.primaryLight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  secondaryButton: {
    backgroundColor: '#E2E8F0',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primaryLight,
  },
  dangerButton: {
    backgroundColor: colors.danger,
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
    shadowOpacity: 0,
    elevation: 0,
  },
  textBase: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: colors.textPrimary,
  },
  outlineText: {
    color: colors.primaryLight,
  },
  disabledText: {
    color: '#94A3B8',
  },
});

export default CustomButton;
