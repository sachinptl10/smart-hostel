import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';
import { toLocalIsoDate } from '../../constants/messMenu';
import {
  fetchMealPreferences,
  updateMealPreferenceThunk,
} from '../../store/slices/messSlice';

const MEAL_ROWS = [
  { key: 'Breakfast', icon: 'sunny-outline', color: '#F59E0B' },
  { key: 'Lunch', icon: 'partly-sunny-outline', color: '#10B981' },
  { key: 'Dinner', icon: 'moon-outline', color: '#2563EB' },
];

const MealOptInCard = ({ mode = 'student' }) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { mealPreferences, isSubmitting } = useSelector((state) => state.mess);

  const [dayOffset, setDayOffset] = useState(0); // 0 = Today, 1 = Tomorrow

  const targetDateIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return toLocalIsoDate(d);
  }, [dayOffset]);

  useEffect(() => {
    dispatch(fetchMealPreferences(targetDateIso));
  }, [dispatch, targetDateIso]);

  const myPrefs = mealPreferences?.myPreferences || {
    Breakfast: 'Eating',
    Lunch: 'Eating',
    Dinner: 'Eating',
  };
  const headcounts = mealPreferences?.headcounts || {};
  const totalStudents = mealPreferences?.totalStudents || 0;

  const handleToggle = (mealType, nextStatus) => {
    if (isSubmitting) return;
    dispatch(
      updateMealPreferenceThunk({
        date: targetDateIso,
        mealType,
        status: nextStatus,
      })
    );
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(350)}
      style={[
        styles.card,
        SHADOWS.soft,
        { backgroundColor: theme.card, borderColor: theme.border },
      ]}
    >
      {/* Header + Today/Tomorrow Switch */}
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.badgeIcon,
              { backgroundColor: theme.successLight },
            ]}
          >
            <Ionicons name="leaf-outline" size={16} color={theme.success} />
          </View>
          <View>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              {mode === 'admin' ? 'Live Kitchen Headcount' : 'Meal Attendance'}
            </Text>
            <Text style={[styles.sub, { color: theme.textMuted }]}>
              {mode === 'admin'
                ? 'Reduce food waste with live counts'
                : 'Skip meals you will miss'}
            </Text>
          </View>
        </View>

        <View
          style={[styles.daySwitch, { backgroundColor: theme.surfaceAlt }]}
        >
          {[
            { offset: 0, label: 'Today' },
            { offset: 1, label: 'Tmrw' },
          ].map((opt) => {
            const active = dayOffset === opt.offset;
            return (
              <Pressable
                key={opt.offset}
                style={({ pressed }) => [
                  styles.daySwitchBtn,
                  active && { backgroundColor: theme.primary },
                  pressed && styles.pressed,
                ]}
                onPress={() => setDayOffset(opt.offset)}
                accessibilityRole="button"
                accessibilityLabel={`Select ${opt.label} meal preferences`}
              >
                <Text
                  style={[
                    styles.daySwitchText,
                    { color: active ? '#FFFFFF' : theme.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Meal Rows */}
      <View style={styles.rowsContainer}>
        {MEAL_ROWS.map((meal) => {
          const currentStatus = myPrefs[meal.key] || 'Eating';
          const isEating = currentStatus === 'Eating';
          const hc = headcounts[meal.key] || {
            eatingCount: totalStudents,
            skippingCount: 0,
          };
          const pct =
            totalStudents > 0
              ? Math.round((hc.eatingCount / totalStudents) * 100)
              : 100;

          return (
            <View
              key={meal.key}
              style={[
                styles.mealRow,
                { borderTopColor: theme.border },
              ]}
            >
              <View style={styles.mealLeft}>
                <Ionicons name={meal.icon} size={18} color={meal.color} />
                <Text style={[styles.mealName, { color: theme.textPrimary }]}>
                  {meal.key}
                </Text>
              </View>

              {mode === 'admin' ? (
                <View style={styles.adminCountCol}>
                  <View style={styles.adminCountTop}>
                    <Text
                      style={[
                        styles.eatingNum,
                        { color: theme.successText },
                      ]}
                    >
                      {hc.eatingCount} Eating
                    </Text>
                    <Text
                      style={[styles.skipNum, { color: theme.textMuted }]}
                    >
                      {hc.skippingCount} Skip
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: theme.surfaceAlt },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${pct}%`,
                          backgroundColor: theme.success,
                        },
                      ]}
                    />
                  </View>
                </View>
              ) : (
                <View style={styles.toggleGroup}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.togglePill,
                      {
                        backgroundColor: isEating
                          ? theme.successLight
                          : theme.surfaceAlt,
                        borderColor: isEating ? theme.success : theme.border,
                      },
                      pressed && styles.pressed,
                    ]}
                    onPress={() => handleToggle(meal.key, 'Eating')}
                    accessibilityRole="button"
                    accessibilityLabel={`Mark ${meal.key} as Eating`}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={isEating ? theme.successText : theme.textMuted}
                    />
                    <Text
                      style={[
                        styles.toggleText,
                        {
                          color: isEating
                            ? theme.successText
                            : theme.textMuted,
                        },
                      ]}
                    >
                      Eating
                    </Text>
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [
                      styles.togglePill,
                      {
                        backgroundColor: !isEating
                          ? theme.warningLight
                          : theme.surfaceAlt,
                        borderColor: !isEating ? theme.warning : theme.border,
                      },
                      pressed && styles.pressed,
                    ]}
                    onPress={() => handleToggle(meal.key, 'Skipping')}
                    accessibilityRole="button"
                    accessibilityLabel={`Mark ${meal.key} as Skipping`}
                  >
                    <Ionicons
                      name="close-circle"
                      size={14}
                      color={!isEating ? theme.warningText : theme.textMuted}
                    />
                    <Text
                      style={[
                        styles.toggleText,
                        {
                          color: !isEating
                            ? theme.warningText
                            : theme.textMuted,
                        },
                      ]}
                    >
                      Skip
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    flex: 1,
  },
  badgeIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...TYPE_SCALE.subhead,
  },
  sub: {
    fontSize: 11,
    fontWeight: '500',
  },
  daySwitch: {
    flexDirection: 'row',
    borderRadius: RADII.pill,
    padding: 3,
  },
  daySwitchBtn: {
    paddingHorizontal: 10,
    minHeight: 32,
    borderRadius: RADII.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  daySwitchText: {
    fontSize: 11,
    fontWeight: '600',
  },
  rowsContainer: {
    marginTop: 2,
  },
  mealRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  mealLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mealName: {
    fontSize: 14,
    fontWeight: '600',
  },
  toggleGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  togglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
    borderWidth: 1,
    gap: 4,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  adminCountCol: {
    width: '54%',
  },
  adminCountTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  eatingNum: {
    fontSize: 12,
    fontWeight: '700',
  },
  skipNum: {
    fontSize: 11,
    fontWeight: '500',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
});

export default MealOptInCard;
