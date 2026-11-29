import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../constants/spacing';
import {
  MEAL_TIMINGS,
  getAllNovemberDates,
  getMenuForDate,
  getSpecialForDate,
  toLocalIsoDate,
} from '../constants/messMenu';

const DATE_ITEM_WIDTH = 62;
const DATE_ITEM_GAP = 8;

const MEAL_SECTIONS = [
  {
    key: 'breakfast',
    label: 'Breakfast',
    icon: 'sunny-outline',
    timing: MEAL_TIMINGS.breakfast,
    color: '#F59E0B',
    image:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
  },
  {
    key: 'lunch',
    label: 'Lunch',
    icon: 'partly-sunny-outline',
    timing: MEAL_TIMINGS.lunch,
    color: '#10B981',
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  },
  {
    key: 'dinner',
    label: 'Dinner',
    icon: 'moon-outline',
    timing: MEAL_TIMINGS.dinner,
    color: '#2563EB',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
  },
];

const parseLocalIso = (isoStr) => {
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const WeeklyMenuScreen = ({ navigation }) => {
  const theme = useThemeColors();
  const listRef = useRef(null);

  const novemberDates = useMemo(() => getAllNovemberDates(), []);
  const todayIso = useMemo(() => toLocalIsoDate(new Date()), []);
  const defaultSelectedIso = novemberDates.includes(todayIso)
    ? todayIso
    : novemberDates[0];

  const [selectedIso, setSelectedIso] = useState(defaultSelectedIso);

  const initialIndex = useMemo(() => {
    const idx = novemberDates.indexOf(defaultSelectedIso);
    return idx >= 0 ? idx : 0;
  }, [novemberDates, defaultSelectedIso]);

  useEffect(() => {
    if (listRef.current && initialIndex > 0) {
      const timer = setTimeout(() => {
        listRef.current?.scrollToIndex({
          index: initialIndex,
          animated: true,
          viewPosition: 0.4,
        });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [initialIndex]);

  const selectedMenu = useMemo(() => getMenuForDate(selectedIso), [selectedIso]);
  const selectedSpecial = useMemo(
    () => getSpecialForDate(selectedIso),
    [selectedIso]
  );

  const selectedHeaderDate = useMemo(() => {
    const d = parseLocalIso(selectedIso);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  }, [selectedIso]);

  const renderDateItem = ({ item: iso }) => {
    const d = parseLocalIso(iso);
    const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate();
    const hasMenu = Boolean(getMenuForDate(iso));
    const isSelected = iso === selectedIso;
    const isToday = iso === todayIso;

    return (
      <Pressable
        style={({ pressed }) => [
          styles.datePill,
          {
            backgroundColor: isSelected ? theme.primary : theme.card,
            borderColor: isSelected
              ? theme.primary
              : isToday
              ? theme.primary
              : theme.border,
            opacity: hasMenu ? 1 : 0.45,
          },
          pressed && styles.pressed,
        ]}
        onPress={() => setSelectedIso(iso)}
        accessibilityRole="button"
        accessibilityLabel={`${dayShort} November ${dayNum}${
          isToday ? ', Today' : ''
        }${hasMenu ? '' : ', menu unavailable'}`}
      >
        <Text
          style={[
            styles.dateDayShort,
            { color: isSelected ? '#DBEAFE' : theme.textSecondary },
          ]}
        >
          {dayShort}
        </Text>
        <Text
          style={[
            styles.dateDayNum,
            { color: isSelected ? '#FFFFFF' : theme.textPrimary },
          ]}
        >
          {dayNum}
        </Text>
        {isToday ? (
          <View
            style={[
              styles.todayDot,
              { backgroundColor: isSelected ? '#FFFFFF' : theme.primary },
            ]}
          />
        ) : null}
      </Pressable>
    );
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: theme.border, backgroundColor: theme.background },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: theme.surfaceAlt },
            pressed && styles.pressed,
          ]}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back to Home"
        >
          <Ionicons name="arrow-back" size={20} color={theme.textPrimary} />
        </Pressable>

        <View style={styles.headerTextWrap}>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
            November menu
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            {selectedHeaderDate}
          </Text>
        </View>
      </View>

      {/* Horizontal Date Strip */}
      <View style={styles.stripContainer}>
        <FlatList
          ref={listRef}
          data={novemberDates}
          keyExtractor={(item) => item}
          renderItem={renderDateItem}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stripContent}
          getItemLayout={(_, index) => ({
            length: DATE_ITEM_WIDTH + DATE_ITEM_GAP,
            offset: (DATE_ITEM_WIDTH + DATE_ITEM_GAP) * index,
            index,
          })}
          onScrollToIndexFailed={() => {}}
        />
      </View>

      {/* Meals Content */}
      <ScrollView
        contentContainerStyle={styles.mealsScroll}
        showsVerticalScrollIndicator={false}
      >
        {!selectedMenu ? (
          <View
            style={[
              styles.emptyCard,
              SHADOWS.soft,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View
              style={[
                styles.emptyIconCircle,
                { backgroundColor: theme.surfaceAlt },
              ]}
            >
              <Ionicons
                name="document-text-outline"
                size={28}
                color={theme.textMuted}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              Menu not published for this day
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              The printed sheet for {selectedHeaderDate} was unreadable or unavailable.
            </Text>
          </View>
        ) : (
          <>
            {selectedSpecial ? (
              <View
                style={[
                  styles.specialCard,
                  SHADOWS.soft,
                  {
                    backgroundColor: theme.warningLight,
                    borderColor: theme.warning,
                  },
                ]}
              >
                <View style={styles.specialHeader}>
                  <Ionicons name="star" size={18} color={theme.warningText} />
                  <Text
                    style={[styles.specialTitle, { color: theme.warningText }]}
                  >
                    Sunday special
                  </Text>
                </View>
                <Text style={[styles.specialBody, { color: theme.textPrimary }]}>
                  Savory: {selectedSpecial.savory}
                </Text>
                <Text style={[styles.specialBody, { color: theme.textPrimary }]}>
                  Sweet: {selectedSpecial.sweet}
                </Text>
              </View>
            ) : null}

            {MEAL_SECTIONS.map((meal, idx) => {
              const dishes = selectedMenu[meal.key] || [];
              return (
                <Animated.View
                  key={`${selectedIso}-${meal.key}`}
                  entering={FadeInDown.duration(260).delay(idx * 55)}
                  style={[
                    styles.mealCard,
                    SHADOWS.soft,
                    { backgroundColor: theme.card, borderColor: theme.border },
                  ]}
                >
                  <Image source={{ uri: meal.image }} style={styles.mealImage} />
                  <View style={styles.mealCardBody}>
                    <View style={styles.mealCardHeader}>
                    <View style={styles.mealTitleRow}>
                      <View
                        style={[
                          styles.mealIconBox,
                          { backgroundColor: `${meal.color}18` },
                        ]}
                      >
                        <Ionicons
                          name={meal.icon}
                          size={18}
                          color={meal.color}
                        />
                      </View>
                      <Text
                        style={[
                          styles.mealCardTitle,
                          { color: theme.textPrimary },
                        ]}
                      >
                        {meal.label}
                      </Text>
                    </View>

                    <View style={styles.timingRow}>
                      <Ionicons
                        name="time-outline"
                        size={13}
                        color={theme.textMuted}
                      />
                      <Text
                        style={[styles.timingText, { color: theme.textMuted }]}
                      >
                        {meal.timing}
                      </Text>
                    </View>
                  </View>

                    <View style={styles.dishList}>
                      {dishes.map((dish, idx) => (
                        <View key={`${dish}-${idx}`} style={styles.dishRow}>
                          <Text
                            style={[styles.bullet, { color: theme.primary }]}
                          >
                            •
                          </Text>
                          <Text
                            style={[
                              styles.dishText,
                              { color: theme.textSecondary },
                            ]}
                          >
                            {dish}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </Animated.View>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    gap: SPACING.sm,
  },
  backButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    ...TYPE_SCALE.headline,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 1,
  },
  stripContainer: {
    paddingVertical: SPACING.sm,
  },
  stripContent: {
    paddingHorizontal: SPACING.md,
    gap: DATE_ITEM_GAP,
  },
  datePill: {
    width: DATE_ITEM_WIDTH,
    minHeight: 68,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xs,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  dateDayShort: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateDayNum: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  todayDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 3,
  },
  mealsScroll: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  specialCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  specialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: 6,
  },
  specialTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  specialBody: {
    ...TYPE_SCALE.body,
    marginTop: 2,
  },
  mealCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  mealImage: {
    width: '100%',
    height: 116,
    backgroundColor: '#E2E8F0',
  },
  mealCardBody: {
    padding: SPACING.md,
  },
  mealCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  mealTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  mealIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealCardTitle: {
    ...TYPE_SCALE.subhead,
  },
  timingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timingText: {
    fontSize: 12,
    fontWeight: '500',
  },
  dishList: {
    gap: 5,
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
  emptyCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  emptyTitle: {
    ...TYPE_SCALE.subhead,
    textAlign: 'center',
    marginBottom: 4,
  },
  emptySub: {
    ...TYPE_SCALE.body,
    textAlign: 'center',
  },
});

export default WeeklyMenuScreen;
