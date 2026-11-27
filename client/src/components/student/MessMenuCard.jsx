import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';

const MEALS = [
  {
    key: 'breakfast',
    label: 'Breakfast',
    icon: 'sunny-outline',
    timing: '7:30 AM – 9:30 AM',
  },
  {
    key: 'lunch',
    label: 'Lunch',
    icon: 'partly-sunny-outline',
    timing: '12:30 PM – 2:30 PM',
  },
  {
    key: 'snacks',
    label: 'Snacks',
    icon: 'cafe-outline',
    timing: '5:00 PM – 6:00 PM',
  },
  {
    key: 'dinner',
    label: 'Dinner',
    icon: 'moon-outline',
    timing: '8:00 PM – 10:00 PM',
  },
];

const getCurrentMealKey = () => {
  const hour = new Date().getHours();
  if (hour < 10) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 18) return 'snacks';
  return 'dinner';
};

const MessMenuCard = ({ menu, onPressFullMenu }) => {
  const theme = useThemeColors();
  const currentMealKey = useMemo(() => getCurrentMealKey(), []);
  const [selectedMealKey, setSelectedMealKey] = useState(currentMealKey);

  if (!menu) return null;

  const selectedMeal =
    MEALS.find((m) => m.key === selectedMealKey) || MEALS[0];
  const mealItems = menu[selectedMeal.key] || 'Menu not updated';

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
          <Ionicons name="restaurant" size={18} color={theme.primary} />
          <Text style={[styles.dayText, { color: theme.textPrimary }]}>
            {menu.dayOfWeek}
          </Text>
        </View>

        {onPressFullMenu ? (
          <TouchableOpacity
            onPress={onPressFullMenu}
            style={styles.linkBtn}
            accessibilityRole="button"
            accessibilityLabel="View full weekly mess menu"
          >
            <Text style={[styles.linkText, { color: theme.primary }]}>
              Weekly Menu
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Horizontal Meal Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {MEALS.map((meal) => {
          const isSelected = meal.key === selectedMealKey;
          const isNow = meal.key === currentMealKey;
          return (
            <TouchableOpacity
              key={meal.key}
              style={[
                styles.mealChip,
                {
                  backgroundColor: isSelected
                    ? theme.primary
                    : theme.surfaceAlt,
                  borderColor: isSelected ? theme.primary : theme.border,
                },
              ]}
              onPress={() => setSelectedMealKey(meal.key)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`${meal.label} menu${isNow ? ', current meal' : ''}`}
            >
              <Ionicons
                name={meal.icon}
                size={15}
                color={isSelected ? '#FFFFFF' : theme.textSecondary}
              />
              <Text
                style={[
                  styles.mealChipText,
                  { color: isSelected ? '#FFFFFF' : theme.textSecondary },
                ]}
              >
                {meal.label}
              </Text>
              {isNow ? (
                <View
                  style={[
                    styles.nowDot,
                    { backgroundColor: isSelected ? '#FFFFFF' : theme.success },
                  ]}
                />
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Active Meal Details */}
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
  linkBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipsScroll: {
    gap: SPACING.xs,
    paddingBottom: SPACING.sm,
  },
  mealChip: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
    gap: 6,
  },
  mealChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  nowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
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
