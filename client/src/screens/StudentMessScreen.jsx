import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../constants/spacing';
import { fetchMessOverview } from '../store/slices/messSlice';
import { fetchNotices } from '../store/slices/noticeSlice';
import {
  MEAL_TIMINGS,
  getMenuForDate,
  getSpecialForDate,
} from '../constants/messMenu';
import { MOCK_NOTICES } from '../constants/mockData';
import StatusBadge from '../components/common/StatusBadge';
import MealOptInCard from '../components/mess/MealOptInCard';
import DishRatingModal from '../components/mess/DishRatingModal';

const DAYS = [
  { label: 'Mon', full: 'Monday', iso: '2026-11-23' },
  { label: 'Tue', full: 'Tuesday', iso: '2026-11-24' },
  { label: 'Wed', full: 'Wednesday', iso: '2026-11-25' },
  { label: 'Thu', full: 'Thursday', iso: '2026-11-26' },
  { label: 'Fri', full: 'Friday', iso: '2026-11-27' },
  { label: 'Sat', full: 'Saturday', iso: '2026-11-28' },
  { label: 'Sun', full: 'Sunday', iso: '2026-11-29' },
];

const JS_DAY_MAP = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MEAL_IMAGES = {
  breakfast:
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
  lunch:
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  dinner:
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
};

const splitMenuString = (str = '') =>
  str
    .split(/\s*[+,]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

const StudentMessScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { weeklyMenu, isLoading: isMessLoading } = useSelector(
    (state) => state.mess
  );
  const { notices: liveNotices, isLoading: isNoticeLoading } = useSelector(
    (state) => state.notices
  );

  const isLoading = isMessLoading || isNoticeLoading;

  useEffect(() => {
    dispatch(fetchMessOverview());
    dispatch(fetchNotices());
  }, [dispatch]);

  const [activeTab, setActiveTab] = useState('mess'); // 'mess' | 'notices'
  const [selectedDay, setSelectedDay] = useState(
    JS_DAY_MAP[new Date().getDay()]
  );
  const [ratingTarget, setRatingTarget] = useState(null); // { mealType, dishes }

  const selectedDayMeta = useMemo(
    () => DAYS.find((d) => d.full === selectedDay) || DAYS[0],
    [selectedDay]
  );

  const selectedMenu = useMemo(() => {
    const serverDay = weeklyMenu?.find((m) => m.dayOfWeek === selectedDay);
    if (serverDay) {
      return {
        breakfast: splitMenuString(serverDay.breakfast),
        lunch: splitMenuString(serverDay.lunch),
        dinner: splitMenuString(serverDay.dinner),
        specialNote: serverDay.specialNote,
      };
    }
    return getMenuForDate(selectedDayMeta.iso);
  }, [weeklyMenu, selectedDay, selectedDayMeta]);

  const selectedSpecial = useMemo(
    () => getSpecialForDate(selectedDayMeta.iso),
    [selectedDayMeta]
  );

  const displayNotices = useMemo(() => {
    if (liveNotices && liveNotices.length > 0) return liveNotices;
    return MOCK_NOTICES;
  }, [liveNotices]);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              dispatch(fetchMessOverview());
              dispatch(fetchNotices());
            }}
            tintColor={theme.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
            Mess & Notices
          </Text>
          <TouchableOpacity
            style={[
              styles.fullMonthBtn,
              { backgroundColor: theme.accentLight, borderColor: theme.border },
            ]}
            onPress={() => navigation.navigate('WeeklyMenu')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Open full November mess menu"
          >
            <Ionicons name="calendar-outline" size={15} color={theme.primary} />
            <Text style={[styles.fullMonthText, { color: theme.primary }]}>
              Full Month
            </Text>
          </TouchableOpacity>
        </View>

        {/* Top Segmented Control */}
        <View
          style={[
            styles.segmentContainer,
            { backgroundColor: theme.surfaceAlt },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              activeTab === 'mess' && { backgroundColor: theme.primary },
            ]}
            onPress={() => setActiveTab('mess')}
            accessibilityRole="button"
            accessibilityLabel="Mess Menu Tab"
          >
            <Ionicons
              name="restaurant-outline"
              size={16}
              color={activeTab === 'mess' ? '#FFFFFF' : theme.textSecondary}
            />
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeTab === 'mess' ? '#FFFFFF' : theme.textSecondary,
                },
              ]}
            >
              Mess Menu
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentBtn,
              activeTab === 'notices' && { backgroundColor: theme.primary },
            ]}
            onPress={() => setActiveTab('notices')}
            accessibilityRole="button"
            accessibilityLabel={`Notices Tab, ${displayNotices.length} notices`}
          >
            <Ionicons
              name="notifications-outline"
              size={16}
              color={activeTab === 'notices' ? '#FFFFFF' : theme.textSecondary}
            />
            <Text
              style={[
                styles.segmentText,
                {
                  color:
                    activeTab === 'notices' ? '#FFFFFF' : theme.textSecondary,
                },
              ]}
            >
              Notices ({displayNotices.length})
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'mess' ? (
          <View>
            {/* Meal Opt-In / Skip Tracking */}
            <MealOptInCard mode="student" />

            {/* Day Picker Row */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.daysScroll}
              contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
            >
              {DAYS.map((day) => {
                const isActive = selectedDay === day.full;
                return (
                  <TouchableOpacity
                    key={day.full}
                    style={[
                      styles.dayPill,
                      {
                        backgroundColor: isActive ? theme.primary : theme.card,
                        borderColor: isActive ? theme.primary : theme.border,
                      },
                    ]}
                    onPress={() => setSelectedDay(day.full)}
                    accessibilityRole="button"
                    accessibilityLabel={`${day.full} menu`}
                  >
                    <Text
                      style={[
                        styles.dayPillText,
                        {
                          color: isActive ? '#FFFFFF' : theme.textSecondary,
                        },
                      ]}
                    >
                      {day.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Sunday Special Banner */}
            {selectedSpecial ? (
              <View
                style={[
                  styles.specialBanner,
                  {
                    backgroundColor: theme.warningLight,
                    borderColor: theme.warning,
                  },
                ]}
              >
                <Ionicons name="star" size={16} color={theme.warningText} />
                <Text
                  style={[styles.specialText, { color: theme.warningText }]}
                >
                  Sunday special: {selectedSpecial.savory} +{' '}
                  {selectedSpecial.sweet}
                </Text>
              </View>
            ) : null}

            {/* Meal Cards with Dummy Food Images */}
            {selectedMenu ? (
              <Animated.View
                key={selectedDay}
                entering={FadeIn.duration(220)}
                style={{ marginTop: 8 }}
              >
                <Animated.View entering={FadeInDown.duration(260).delay(30)}>
                  <MealCard
                    imageUri={MEAL_IMAGES.breakfast}
                    icon="sunny-outline"
                    iconColor="#F59E0B"
                    title="Breakfast"
                    timing={MEAL_TIMINGS.breakfast}
                    dishes={selectedMenu.breakfast}
                    theme={theme}
                    onRate={() =>
                      setRatingTarget({
                        mealType: 'Breakfast',
                        dishes: selectedMenu.breakfast,
                      })
                    }
                  />
                </Animated.View>
                <Animated.View entering={FadeInDown.duration(260).delay(90)}>
                  <MealCard
                    imageUri={MEAL_IMAGES.lunch}
                    icon="partly-sunny-outline"
                    iconColor="#10B981"
                    title="Lunch"
                    timing={MEAL_TIMINGS.lunch}
                    dishes={selectedMenu.lunch}
                    theme={theme}
                    onRate={() =>
                      setRatingTarget({
                        mealType: 'Lunch',
                        dishes: selectedMenu.lunch,
                      })
                    }
                  />
                </Animated.View>
                <Animated.View entering={FadeInDown.duration(260).delay(150)}>
                  <MealCard
                    imageUri={MEAL_IMAGES.dinner}
                    icon="moon-outline"
                    iconColor="#2563EB"
                    title="Dinner"
                    timing={MEAL_TIMINGS.dinner}
                    dishes={selectedMenu.dinner}
                    theme={theme}
                    onRate={() =>
                      setRatingTarget({
                        mealType: 'Dinner',
                        dishes: selectedMenu.dinner,
                      })
                    }
                  />
                </Animated.View>
              </Animated.View>
            ) : (
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                <Ionicons
                  name="restaurant-outline"
                  size={28}
                  color={theme.textMuted}
                />
                <Text
                  style={[styles.emptyText, { color: theme.textSecondary }]}
                >
                  Menu not published for {selectedDay}.
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View>
            {displayNotices.map((notice) => (
              <View
                key={notice._id || notice.id}
                style={[
                  styles.noticeCard,
                  SHADOWS.soft,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
              >
                <View style={styles.noticeHeader}>
                  <StatusBadge
                    label={notice.category || notice.priority || 'General'}
                  />
                  <Text
                    style={[styles.noticeDate, { color: theme.textMuted }]}
                  >
                    {notice.createdAt
                      ? new Date(notice.createdAt).toLocaleDateString()
                      : notice.date}
                  </Text>
                </View>
                <Text
                  style={[styles.noticeTitle, { color: theme.textPrimary }]}
                >
                  {notice.title}
                </Text>
                <Text
                  style={[styles.noticeContent, { color: theme.textSecondary }]}
                >
                  {notice.content}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <DishRatingModal
        visible={!!ratingTarget}
        onClose={() => setRatingTarget(null)}
        mealType={ratingTarget?.mealType}
        dishes={ratingTarget?.dishes || []}
        menuDate={selectedDayMeta.iso}
      />
    </SafeAreaView>
  );
};

const MealCard = ({
  imageUri,
  icon,
  iconColor,
  title,
  timing,
  dishes = [],
  theme,
  onRate,
}) => (
  <View
    style={[
      styles.mealCard,
      SHADOWS.soft,
      { backgroundColor: theme.card, borderColor: theme.border },
    ]}
  >
    <Image source={{ uri: imageUri }} style={styles.mealImage} />
    <View style={styles.mealBody}>
      <View style={styles.mealHeader}>
        <View style={[styles.mealIconBox, { backgroundColor: `${iconColor}18` }]}>
          <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.mealTitle, { color: theme.textPrimary }]}>
            {title}
          </Text>
          <Text style={[styles.mealTiming, { color: theme.textMuted }]}>
            {timing}
          </Text>
        </View>
        {onRate ? (
          <TouchableOpacity
            style={[
              styles.rateBtn,
              { backgroundColor: theme.warningLight, borderColor: theme.warning },
            ]}
            onPress={onRate}
            accessibilityRole="button"
            accessibilityLabel={`Rate ${title} dishes`}
          >
            <Ionicons name="star" size={13} color={theme.warningText} />
            <Text style={[styles.rateBtnText, { color: theme.warningText }]}>
              Rate
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.dishList}>
        {dishes.map((dish, idx) => (
          <View key={`${dish}-${idx}`} style={styles.dishRow}>
            <Text style={[styles.bullet, { color: theme.primary }]}>•</Text>
            <Text style={[styles.dishText, { color: theme.textSecondary }]}>
              {dish}
            </Text>
          </View>
        ))}
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  screenTitle: {
    ...TYPE_SCALE.headline,
  },
  fullMonthBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    minHeight: 38,
    borderRadius: RADII.pill,
    borderWidth: 1,
    gap: 5,
  },
  fullMonthText: {
    fontSize: 12,
    fontWeight: '600',
  },
  segmentContainer: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    marginBottom: SPACING.md,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    borderRadius: 10,
    gap: 6,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  daysScroll: {
    marginBottom: SPACING.xs,
  },
  dayPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    minHeight: 38,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  specialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADII.sm,
    marginTop: SPACING.xs,
    marginBottom: 4,
    gap: 8,
    borderWidth: 1,
  },
  specialText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  mealCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: SPACING.sm,
  },
  mealImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#E2E8F0',
  },
  mealBody: {
    padding: SPACING.md,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    gap: 10,
  },
  mealIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealTitle: {
    ...TYPE_SCALE.subhead,
  },
  mealTiming: {
    fontSize: 12,
    fontWeight: '500',
  },
  rateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    minHeight: 34,
    borderRadius: RADII.pill,
    borderWidth: 1,
    gap: 4,
  },
  rateBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dishList: {
    gap: 3,
    marginTop: 2,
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
    gap: 8,
    marginTop: SPACING.sm,
  },
  emptyText: {
    ...TYPE_SCALE.body,
    textAlign: 'center',
  },
  noticeCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noticeDate: {
    fontSize: 11,
  },
  noticeTitle: {
    ...TYPE_SCALE.subhead,
    marginBottom: 4,
  },
  noticeContent: {
    ...TYPE_SCALE.body,
  },
});

export default StudentMessScreen;
