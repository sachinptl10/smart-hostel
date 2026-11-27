import React, { useState, useMemo } from 'react';
import { View, Text, Pressable, Image, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';
import {
  MEAL_TIMINGS,
  getMenuForDate,
  getSpecialForDate,
} from '../../constants/messMenu';

const MEALS = [
  {
    key: 'breakfast',
    label: 'Breakfast',
    timing: MEAL_TIMINGS.breakfast,
    startMin: 7 * 60 + 30,  // 450
    endMin: 9 * 60 + 30,    // 570
    image:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=400&q=80',
  },
  {
    key: 'lunch',
    label: 'Lunch',
    timing: MEAL_TIMINGS.lunch,
    startMin: 12 * 60 + 30, // 750
    endMin: 14 * 60 + 30,   // 870
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80',
  },
  {
    key: 'dinner',
    label: 'Dinner',
    timing: MEAL_TIMINGS.dinner,
    startMin: 20 * 60,      // 1200
    endMin: 21 * 60 + 30,   // 1290
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=400&q=80',
  },
];

export const mealStatus = (date = new Date()) => {
  const nowMin = date.getHours() * 60 + date.getMinutes();

  const current = MEALS.find(
    (m) => nowMin >= m.startMin && nowMin <= m.endMin
  );

  // After dinner ends (> 21:30), default to Tomorrow's Breakfast
  const afterDinner = nowMin > MEALS[MEALS.length - 1].endMin;
  const upcoming = afterDinner
    ? MEALS[0]
    : MEALS.find((m) => m.startMin > nowMin) || MEALS[0];

  const statuses = {};
  MEALS.forEach((m) => {
    if (current && current.key === m.key) {
      statuses[m.key] = 'Now';
    } else if (!current && afterDinner && m.key === 'breakfast') {
      statuses[m.key] = 'Tomorrow';
    } else if (!current && upcoming.key === m.key) {
      statuses[m.key] = 'Next';
    } else if (current && upcoming.key === m.key && !afterDinner) {
      statuses[m.key] = 'Next';
    } else {
      statuses[m.key] = null;
    }
  });

  const defaultKey = current ? current.key : upcoming.key;
  return { statuses, defaultKey, isTomorrowMode: afterDinner };
};

const splitDishes = (str = '') =>
  str
    .split(/\s*[+,]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

const MessMenuCard = () => {
  const theme = useThemeColors();
  const weeklyMenu = useSelector((state) => state.mess?.weeklyMenu || []);
  const { statuses, defaultKey, isTomorrowMode } = useMemo(
    () => mealStatus(),
    []
  );
  const [selectedMealKey, setSelectedMealKey] = useState(defaultKey);

  const displayDate = useMemo(() => {
    const d = new Date();
    if (isTomorrowMode) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  }, [isTomorrowMode]);

  const dateLabel = useMemo(
    () =>
      displayDate.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    [displayDate]
  );

  const weekdayName = useMemo(
    () => displayDate.toLocaleDateString('en-US', { weekday: 'long' }),
    [displayDate]
  );

  const menu = useMemo(() => {
    const serverDay = weeklyMenu.find((m) => m.dayOfWeek === weekdayName);
    if (serverDay) {
      return {
        breakfast: splitDishes(serverDay.breakfast),
        lunch: splitDishes(serverDay.lunch),
        dinner: splitDishes(serverDay.dinner),
      };
    }
    return getMenuForDate(displayDate);
  }, [weeklyMenu, weekdayName, displayDate]);
  const special = useMemo(() => getSpecialForDate(displayDate), [displayDate]);

  const selectedMeal =
    MEALS.find((m) => m.key === selectedMealKey) || MEALS[0];
  const selectedBadge = statuses[selectedMeal.key];
  const dishes = menu ? menu[selectedMeal.key] || [] : [];

  return (
    <View
      style={[
        styles.card,
        SHADOWS.soft,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
    >
      {/* Card Header */}
      <View style={styles.headerRow}>
        <View style={styles.dayRow}>
          <Ionicons name="restaurant" size={16} color={theme.primary} />
          <Text style={[styles.dayText, { color: theme.textPrimary }]}>
            {dateLabel}
          </Text>
        </View>

        {menu && selectedBadge ? (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  selectedBadge === 'Now'
                    ? theme.successLight
                    : selectedBadge === 'Tomorrow'
                    ? theme.warningLight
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
                      : selectedBadge === 'Tomorrow'
                      ? theme.warningText
                      : theme.primary,
                },
              ]}
            >
              {selectedBadge}
            </Text>
          </View>
        ) : null}
      </View>

      {!menu ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          <Ionicons
            name="document-text-outline"
            size={24}
            color={theme.textMuted}
          />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Menu not published for this day
          </Text>
        </View>
      ) : (
        <>
          {/* 3 Meal Chips in One Row */}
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
                            : badge === 'Tomorrow'
                            ? theme.warningText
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

          {/* Dishes Bullet List & Timing */}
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
                <Ionicons
                  name="time-outline"
                  size={13}
                  color={theme.textMuted}
                />
                <Text style={[styles.timingText, { color: theme.textMuted }]}>
                  {selectedMeal.timing}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.dishList}>
                {dishes.map((dish, idx) => (
                  <View key={`${dish}-${idx}`} style={styles.dishRow}>
                    <Text style={[styles.bullet, { color: theme.primary }]}>•</Text>
                    <Text
                      style={[styles.dishText, { color: theme.textSecondary }]}
                    >
                      {dish}
                    </Text>
                  </View>
                ))}
              </View>
              <Image
                source={{ uri: selectedMeal.image }}
                style={styles.mealThumb}
              />
            </View>
          </View>

          {/* Sunday Special Row */}
          {special ? (
            <View
              style={[
                styles.specialRow,
                {
                  backgroundColor: theme.warningLight,
                  borderColor: theme.warning,
                },
              ]}
            >
              <Ionicons name="star" size={15} color={theme.warningText} />
              <Text
                style={[styles.specialText, { color: theme.warningText }]}
              >
                Sunday special: {special.savory} + {special.sweet}
              </Text>
            </View>
          ) : null}
        </>
      )}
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
  emptyBox: {
    borderRadius: RADII.sm,
    borderWidth: 1,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  emptyText: {
    ...TYPE_SCALE.body,
    textAlign: 'center',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  mealChip: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: SPACING.xs,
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
    fontSize: 13,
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
    marginBottom: SPACING.xs,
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
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  dishList: {
    flex: 1,
    gap: 4,
  },
  mealThumb: {
    width: 68,
    height: 68,
    borderRadius: RADII.sm,
    backgroundColor: '#E2E8F0',
  },
  dishRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  bullet: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  dishText: {
    ...TYPE_SCALE.body,
    flex: 1,
  },
  specialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
  specialText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
});

export default MessMenuCard;
