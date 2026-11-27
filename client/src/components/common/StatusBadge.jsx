import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../constants/colors';

const STATUS_MAP = {
  // Expense statuses
  Paid: { bg: colors.successLight, text: '#047857' },
  Pending: { bg: colors.warningLight, text: '#B45309' },
  Overdue: { bg: colors.dangerLight, text: '#B91C1C' },

  // Complaint statuses
  Resolved: { bg: colors.successLight, text: '#047857' },
  Assigned: { bg: colors.infoLight, text: '#0E7490' },
  'In Progress': { bg: '#EDE9FE', text: '#6D28D9' },

  // Notice categories
  Urgent: { bg: colors.dangerLight, text: '#B91C1C' },
  Maintenance: { bg: colors.warningLight, text: '#B45309' },
  Mess: { bg: colors.successLight, text: '#047857' },
  General: { bg: colors.accentLight, text: colors.accent },
  Event: { bg: '#FCE7F3', text: '#BE185D' },

  // Priorities
  High: { bg: colors.dangerLight, text: '#B91C1C' },
  Medium: { bg: colors.warningLight, text: '#B45309' },
  Low: { bg: colors.successLight, text: '#047857' },

  // Room status
  Available: { bg: colors.successLight, text: '#047857' },
  Full: { bg: colors.accentLight, text: colors.accent },

  // Asset conditions & working statuses
  Working: { bg: colors.successLight, text: '#047857' },
  'Not Working': { bg: colors.dangerLight, text: '#B91C1C' },
  'Under Repair': { bg: colors.warningLight, text: '#B45309' },
  Retired: { bg: '#F1F5F9', text: '#64748B' },
  New: { bg: colors.infoLight, text: '#0E7490' },
  Good: { bg: colors.successLight, text: '#047857' },
  Fair: { bg: colors.warningLight, text: '#B45309' },
  Damaged: { bg: colors.dangerLight, text: '#B91C1C' },
  Replaced: { bg: '#EDE9FE', text: '#6D28D9' },

  // Attendance & Leave statuses
  Present: { bg: colors.successLight, text: '#047857' },
  Absent: { bg: colors.dangerLight, text: '#B91C1C' },
  Late: { bg: colors.warningLight, text: '#B45309' },
  'On Leave': { bg: colors.infoLight, text: '#0E7490' },
  Unmarked: { bg: '#F1F5F9', text: '#64748B' },
  Approved: { bg: colors.successLight, text: '#047857' },
  Rejected: { bg: colors.dangerLight, text: '#B91C1C' },
};

const StatusBadge = ({ label, style }) => {
  const palette = STATUS_MAP[label] || { bg: '#F1F5F9', text: colors.textSecondary };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
  },
});

export default StatusBadge;
