import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, SHADOWS } from '../../constants/spacing';

const StatCard = ({
  icon,
  iconColor,
  iconBg,
  value,
  valueColor,
  label,
  subLabel,
  pillText,
  pillBg,
  pillColor,
  cardBg,
  cardBorder,
  flexWeight = 1,
  prominent = false,
  onPress,
  accessibilityLabel,
}) => {
  const theme = useThemeColors();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        SHADOWS.soft,
        {
          flex: flexWeight,
          backgroundColor: cardBg || theme.card,
          borderColor: cardBorder || theme.border,
          borderWidth: prominent ? 1.5 : 1,
        },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || `${label}: ${value}`}
    >
      <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={19} color={iconColor} />
      </View>

      <Text
        style={[
          prominent ? styles.prominentValue : styles.value,
          { color: valueColor || theme.textPrimary },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>

      <Text
        style={[styles.label, { color: theme.textSecondary }]}
        numberOfLines={1}
      >
        {label}
      </Text>

      {pillText ? (
        <View
          style={[
            styles.pill,
            { backgroundColor: pillBg || theme.primary },
          ]}
        >
          <Text style={[styles.pillText, { color: pillColor || '#FFFFFF' }]}>
            {pillText}
          </Text>
        </View>
      ) : subLabel ? (
        <Text
          style={[
            styles.subLabel,
            { color: valueColor || theme.textMuted },
          ]}
          numberOfLines={1}
        >
          {subLabel}
        </Text>
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: 120,
    minWidth: 44,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  value: {
    fontSize: 16,
    fontWeight: '700',
  },
  prominentValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  subLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  pill: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
  },
});

export default StatCard;
