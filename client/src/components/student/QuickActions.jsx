import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';

const ACTIONS = [
  {
    key: 'complaint',
    label: 'Raise Complaint',
    icon: 'construct-outline',
    color: '#EF4444',
    bgLight: '#FEF2F2',
    bgDark: 'rgba(239, 68, 68, 0.16)',
  },
  {
    key: 'dues',
    label: 'Pay Dues',
    icon: 'wallet-outline',
    color: '#10B981',
    bgLight: '#ECFDF5',
    bgDark: 'rgba(16, 185, 129, 0.16)',
  },
  {
    key: 'leave',
    label: 'Leave / Outpass',
    icon: 'calendar-outline',
    color: '#2563EB',
    bgLight: '#EFF6FF',
    bgDark: 'rgba(37, 99, 235, 0.18)',
  },
  {
    key: 'visitors',
    label: 'Visitors',
    icon: 'people-outline',
    color: '#F59E0B',
    bgLight: '#FFFBEB',
    bgDark: 'rgba(245, 158, 11, 0.16)',
  },
];

const QuickActions = ({ onActionPress }) => {
  const theme = useThemeColors();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
        Quick Actions
      </Text>
      <View style={styles.grid}>
        {ACTIONS.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.actionCard,
              SHADOWS.soft,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
            onPress={() => onActionPress && onActionPress(item.key)}
            activeOpacity={0.78}
            accessibilityRole="button"
            accessibilityLabel={item.label}
          >
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: theme.isDark ? item.bgDark : item.bgLight },
              ]}
            >
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <Text
              style={[styles.actionLabel, { color: theme.textPrimary }]}
              numberOfLines={2}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPE_SCALE.title,
    marginBottom: SPACING.sm,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  actionCard: {
    flex: 1,
    minHeight: 92,
    minWidth: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  actionLabel: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default QuickActions;
