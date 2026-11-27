import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';

const EmptyState = ({
  icon = 'folder-open-outline',
  title = 'Nothing here yet',
  message = 'Check back later for updates.',
  actionLabel,
  onActionPress,
}) => {
  const theme = useThemeColors();

  return (
    <View
      style={[
        styles.container,
        SHADOWS.soft,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: theme.surfaceAlt },
        ]}
      >
        <Ionicons name={icon} size={26} color={theme.textMuted} />
      </View>

      <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
      <Text style={[styles.message, { color: theme.textSecondary }]}>
        {message}
      </Text>

      {actionLabel && onActionPress ? (
        <Pressable
          style={({ pressed }) => [
            styles.actionBtn,
            { backgroundColor: theme.primary },
            pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
          ]}
          onPress={onActionPress}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  title: {
    ...TYPE_SCALE.subhead,
    textAlign: 'center',
    marginBottom: 4,
  },
  message: {
    ...TYPE_SCALE.body,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  actionBtn: {
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default EmptyState;
