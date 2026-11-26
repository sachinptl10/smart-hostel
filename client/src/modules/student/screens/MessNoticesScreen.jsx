import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../../theme/colors';
import { fetchStudentDashboard } from '../../../store/slices/studentSlice';
import Card from '../../../components/common/Card';
import StatusBadge from '../../../components/common/StatusBadge';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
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

const MessNoticesScreen = () => {
  const dispatch = useDispatch();
  const { weeklyMessMenu, notices, isLoading } = useSelector(
    (state) => state.student
  );

  const [activeTab, setActiveTab] = useState('mess'); // 'mess' | 'notices'
  const [selectedDay, setSelectedDay] = useState(
    JS_DAY_MAP[new Date().getDay()]
  );

  const selectedDayMenu = weeklyMessMenu.find(
    (m) => m.dayOfWeek === selectedDay
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => dispatch(fetchStudentDashboard())}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>Mess & Notices</Text>

      {/* Top Segmented Control */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'mess' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('mess')}
        >
          <Ionicons
            name="restaurant-outline"
            size={16}
            color={activeTab === 'mess' ? '#FFFFFF' : colors.textSecondary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'mess' && styles.segmentTextActive,
            ]}
          >
            Mess Menu
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'notices' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('notices')}
        >
          <Ionicons
            name="notifications-outline"
            size={16}
            color={activeTab === 'notices' ? '#FFFFFF' : colors.textSecondary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'notices' && styles.segmentTextActive,
            ]}
          >
            Notices ({notices.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'mess' ? (
        <View>
          {/* Day Picker */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.daysScroll}
            contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
          >
            {DAYS.map((day) => {
              const isActive = selectedDay === day;
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayPill, isActive && styles.dayPillActive]}
                  onPress={() => setSelectedDay(day)}
                >
                  <Text
                    style={[
                      styles.dayPillText,
                      isActive && styles.dayPillTextActive,
                    ]}
                  >
                    {day.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Selected Day Menu */}
          {selectedDayMenu ? (
            <View style={{ marginTop: 8 }}>
              {selectedDayMenu.specialNote ? (
                <View style={styles.specialBanner}>
                  <Ionicons name="star" size={16} color={colors.warning} />
                  <Text style={styles.specialText}>
                    {selectedDayMenu.specialNote}
                  </Text>
                </View>
              ) : null}

              <MealCard
                icon="sunny-outline"
                iconColor="#F59E0B"
                title="Breakfast"
                timing="07:30 AM - 09:30 AM"
                items={selectedDayMenu.breakfast}
              />
              <MealCard
                icon="partly-sunny-outline"
                iconColor="#10B981"
                title="Lunch"
                timing="12:30 PM - 02:30 PM"
                items={selectedDayMenu.lunch}
              />
              <MealCard
                icon="cafe-outline"
                iconColor="#8B5CF6"
                title="Evening Snacks"
                timing="05:00 PM - 06:00 PM"
                items={selectedDayMenu.snacks}
              />
              <MealCard
                icon="moon-outline"
                iconColor="#3B82F6"
                title="Dinner"
                timing="08:00 PM - 10:00 PM"
                items={selectedDayMenu.dinner}
              />
            </View>
          ) : (
            <Card>
              <Text style={styles.emptyText}>
                No menu found for {selectedDay}. Load sample data from Home tab.
              </Text>
            </Card>
          )}
        </View>
      ) : (
        <View>
          {notices.length > 0 ? (
            notices.map((notice) => (
              <Card key={notice._id} style={styles.noticeCard}>
                <View style={styles.noticeHeader}>
                  <StatusBadge label={notice.category} />
                  <Text style={styles.noticeDate}>
                    {new Date(notice.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={styles.noticeTitle}>{notice.title}</Text>
                <Text style={styles.noticeContent}>{notice.content}</Text>
              </Card>
            ))
          ) : (
            <Card>
              <Text style={styles.emptyText}>No hostel notices posted yet.</Text>
            </Card>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const MealCard = ({ icon, iconColor, title, timing, items }) => (
  <Card style={styles.mealCard}>
    <View style={styles.mealHeader}>
      <View style={[styles.mealIconBox, { backgroundColor: `${iconColor}18` }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View>
        <Text style={styles.mealTitle}>{title}</Text>
        <Text style={styles.mealTiming}>{timing}</Text>
      </View>
    </View>
    <Text style={styles.mealItems}>{items}</Text>
  </Card>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    paddingTop: 48,
    paddingBottom: 30,
  },
  screenTitle: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: 14,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: colors.primaryLight,
  },
  segmentText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  daysScroll: {
    marginBottom: 8,
  },
  dayPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayPillText: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  dayPillTextActive: {
    color: '#FFFFFF',
  },
  specialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningLight,
    padding: 10,
    borderRadius: 12,
    marginBottom: 6,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  specialText: {
    color: '#B45309',
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.semibold,
  },
  mealCard: {
    marginVertical: 6,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  mealIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  mealTiming: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  mealItems: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  noticeCard: {
    marginVertical: 6,
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noticeDate: {
    fontSize: 11,
    color: colors.textMuted,
  },
  noticeTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  noticeContent: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: typography.fontSizes.sm,
    paddingVertical: 14,
  },
});

export default MessNoticesScreen;
