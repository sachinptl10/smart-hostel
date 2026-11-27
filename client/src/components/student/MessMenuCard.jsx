import React, { useState, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';

const MEALS = [
  {
    key: 'breakfast',
    label: 'Breakfast',
    icon: 'sunny-outline',
    timing: '7:30 – 9:30 AM',
    startMin: 7 * 60 + 30,  // 450
    endMin: 9 * 60 + 30,    // 570
  },
  {
    key: 'lunch',
    label: 'Lunch',
    icon: 'partly-sunny-outline',
    timing: '12:30 – 2:30 PM',
    startMin: 12 * 60 + 30, // 750
    endMin: 14 * 60 + 30,   // 870
  },
  {
    key: 'snacks',
    label: 'Snacks',
    icon: 'cafe-outline',
    timing: '5:00 – 6:00 PM',
    startMin: 17 * 60,      // 1020
    endMin: 18 * 60,        // 1080
  },
  {
    key: 'dinner',
    label: 'Dinner',
    icon: 'moon-outline',
    timing: '8:00 – 9:30 PM',
    startMin: 20 * 60,      // 1200
    endMin: 21 * 60 + 30,   // 1290
  },
];

export const mealStatus = (date = new Date()) => {
  const nowMin = date.getHours() * 60 + date.getMinutes();

  // Check if any meal is currently being served
  const current = MEALS.find(
    (m) => nowMin >= m.startMin && nowMin <= m.endMin
  );

  // Find the upcoming meal
  const upcoming =
    MEALS.find((m) => m.startMin > nowMin) || MEALS[0];

  const statuses = {};
  MEALS.forEach((m) => {
    if (current && current.key === m.key) {
      statuses[m.key] = 'Now';
    } else if (!current && upcoming.key === m.key) {
      statuses[m.key] = 'Next';
    } else if (current && upcoming.key === m.key) {
      statuses[m.key] = 'Next';
    } else {
      statuses[m.key] = null;
    }
  });

  const defaultKey = current ? current.key : upcoming.key;
  return { statuses, defaultKey };
};

const MessMenuCard = ({ menu }) => {
  const theme = useThemeColors();
  const { statuses, defaultKey } = useMemo(() => mealStatus(), []);
  const [selectedMealKey, setSelectedMealKey] = useState(defaultKey);

  if (!menu) return null;

  const selectedMeal =
    MEALS.find((m) => m.key === selectedMealKey) || MEALS[0];
  const selectedBadge = statuses[selectedMeal.key];
  const mealItems = menu[selectedMeal.key] || 'Menu not updated';

  return (
    <View
      style={[
        styles.card,
        SHADOWS.soft,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
    >
      {/* Card Day Header (single link lives in SectionHeader above) */}
      <View style={styles.headerRow}>
        <View style={styles.dayRow}>
          <Ionicons name="restaurant" size={16} color={theme.primary} />
          <Text style={[styles.dayText, { color: theme.textPrimary }]}>
            {menu.dayOfWeek}
          </Text>
        </View>

        {selectedBadge ? (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  selectedBadge === 'Now'
                    ? theme.successLight
                    : theme.accentLight,
              },
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                {
                  color:
                    selectedBadge === 'Now'
                      ? theme.successText
                      : theme.primary,
                },
              ]}
            >
              {selectedBadge}
            </Text>
          </View>
        ) : null}
      </View>

      {/* All 4 Meal Chips in One Row */}
      <View style={styles.chipsRow}>
        {MEALS.map((meal) => {
          const isSelected = meal.key === selectedMealKey;
          const badge = statuses[meal.key];

          return (
            <Pressable
              key={meal.key}
              style={({ pressed }) => [
                styles.mealChip,
                {
                  backgroundColor: isSelected
                    ? theme.primary
                    : theme.surfaceAlt,
                  borderColor: isSelected ? theme.primary : theme.border,
                },
                pressed && styles.pressed,
              ]}
              onPress={() => setSelectedMealKey(meal.key)}
              accessibilityRole="button"
              accessibilityLabel={`${meal.label} menu${badge ? `, ${badge}` : ''}`}
            >
              <Text
                style={[
                  styles.mealChipText,
                  { color: isSelected ? '#FFFFFF' : theme.textSecondary },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {meal.label}
              </Text>
              {badge ? (
                <Text
                  style={[
                    styles.miniBadge,
                    {
                      color: isSelected
                        ? '#DBEAFE'
                        : badge === 'Now'
                        ? theme.successText
                        : theme.primary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {badge}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {/* Selected Meal Details */}
      <View
        style={[
          styles.detailBox,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}
      >
        <View style={styles.timingRow}>
          <Text style={[styles.mealTitle, { color: theme.textPrimary }]}>
            {selectedMeal.label}
          </Text>
          <View style={styles.timingBadge}>
            <Ionicons name="time-outline" size={13} color={theme.textMuted} />
            <Text style={[styles.timingText, { color: theme.textMuted }]}>
              {selectedMeal.timing}
            </Text>
          </View>
        </View>
        <Text style={[styles.itemsText, { color: theme.textSecondary }]}>
          {mealItems}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  dayText: {
    ...TYPE_SCALE.subhead,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  mealChip: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  mealChipText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  miniBadge: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 1,
  },
  detailBox: {
    borderRadius: RADII.sm,
    borderWidth: 1,
    padding: SPACING.sm,
  },
  timingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  mealTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  timingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timingText: {
    fontSize: 12,
    fontWeight: '500',
  },
  itemsText: {
    ...TYPE_SCALE.body,
  },
});

export default MessMenuCard;
