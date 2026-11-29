import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';

const getStatusStyle = (status, theme) => {
  switch (status) {
    case 'Resolved':
      return {
        bg: theme.successLight,
        text: theme.successText,
        icon: 'checkmark-circle-outline',
      };
    case 'In Progress':
      return {
        bg: theme.warningLight,
        text: theme.warningText,
        icon: 'time-outline',
      };
    case 'Open':
    default:
      return {
        bg: theme.dangerLight,
        text: theme.dangerText,
        icon: 'alert-circle-outline',
      };
  }
};

const ComplaintCard = ({ complaint, onPress }) => {
  const theme = useThemeColors();
  const palette = getStatusStyle(complaint?.status, theme);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        SHADOWS.soft,
        { backgroundColor: theme.card, borderColor: theme.border },
        pressed && { transform: [{ scale: 0.97 }], opacity: 0.92 },
      ]}
      onPress={() => onPress && onPress(complaint)}
      accessibilityRole="button"
      accessibilityLabel={`Complaint: ${complaint.title}, status ${complaint.status}`}
    >
      <View style={styles.topRow}>
        <Text
          style={[styles.title, { color: theme.textPrimary }]}
          numberOfLines={1}
        >
          {complaint.title}
        </Text>

        <View style={[styles.statusPill, { backgroundColor: palette.bg }]}>
          <Ionicons name={palette.icon} size={13} color={palette.text} />
          <Text style={[styles.statusText, { color: palette.text }]}>
            {complaint.status}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <Text style={[styles.metaText, { color: theme.textSecondary }]}>
          {complaint.category} • Room {complaint.roomNumber}
        </Text>
        <Text style={[styles.dateText, { color: theme.textMuted }]}>
          {complaint.date}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    minHeight: 44,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  title: {
    ...TYPE_SCALE.subhead,
    fontWeight: '800',
    flex: 1,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default ComplaintCard;
