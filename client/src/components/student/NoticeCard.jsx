import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';

const NoticeCard = ({ notice, onPress }) => {
  const theme = useThemeColors();
  const isUrgent = notice?.priority === 'Urgent';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        SHADOWS.soft,
        {
          backgroundColor: theme.card,
          borderColor: isUrgent ? theme.danger : theme.border,
        },
        pressed && { transform: [{ scale: 0.97 }], opacity: 0.92 },
      ]}
      onPress={() => onPress && onPress(notice)}
      accessibilityRole="button"
      accessibilityLabel={`${notice.priority} notice: ${notice.title}, ${notice.date}`}
    >
      <View style={styles.topRow}>
        <View style={styles.badgesRow}>
          <View
            style={[
              styles.priorityBadge,
              {
                backgroundColor: isUrgent ? theme.dangerLight : theme.infoLight,
              },
            ]}
          >
            <Ionicons
              name={isUrgent ? 'warning-outline' : 'information-circle-outline'}
              size={13}
              color={isUrgent ? theme.dangerText : theme.infoText}
            />
            <Text
              style={[
                styles.priorityText,
                { color: isUrgent ? theme.dangerText : theme.infoText },
              ]}
            >
              {notice.priority || 'Info'}
            </Text>
          </View>

          {notice.isNew ? (
            <View style={[styles.newBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.newText}>New</Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.dateText, { color: theme.textMuted }]}>
          {notice.date}
        </Text>
      </View>

      <Text
        style={[styles.title, { color: theme.textPrimary }]}
        numberOfLines={1}
      >
        {notice.title}
      </Text>
      <Text
        style={[styles.body, { color: theme.textSecondary }]}
        numberOfLines={2}
      >
        {notice.content}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
    minHeight: 44,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    gap: 4,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '700',
  },
  newBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  newText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    marginBottom: 2,
  },
  body: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
});

export default NoticeCard;
