import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../../theme/colors';
import {
  fetchStudentDashboard,
  seedStudentDemoThunk,
} from '../../../store/slices/studentSlice';
import Card from '../../../components/common/Card';
import StatusBadge from '../../../components/common/StatusBadge';
import SectionHeader from '../../../components/common/SectionHeader';
import CustomButton from '../../../components/common/CustomButton';

const StudentOverviewScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const {
    profile,
    room,
    todayMessMenu,
    notices,
    expenses,
    complaints,
    isLoading,
  } = useSelector((state) => state.student);

  useEffect(() => {
    dispatch(fetchStudentDashboard());
  }, [dispatch]);

  const onRefresh = () => {
    dispatch(fetchStudentDashboard());
  };

  const activeProfile = profile || user;
  const latestExpense = expenses && expenses.length > 0 ? expenses[0] : null;
  const pendingComplaintsCount = complaints.filter(
    (c) => c.status !== 'Resolved'
  ).length;
  const isDashboardEmpty =
    !room && !todayMessMenu && notices.length === 0 && expenses.length === 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Top Welcome Banner */}
      <View style={styles.topBanner}>
        <View style={styles.greetingCol}>
          <Text style={styles.greetingLabel}>Welcome back,</Text>
          <Text style={styles.studentName}>{activeProfile?.name || 'Student'}</Text>
          <Text style={styles.metaText}>
            Roll: {activeProfile?.rollNumber || 'N/A'} •{' '}
            {activeProfile?.hostelBlock || 'Block A'}
          </Text>
        </View>
        <View style={styles.roomPill}>
          <Ionicons name="bed-outline" size={16} color="#FFFFFF" />
          <Text style={styles.roomPillText}>
            {room?.roomNumber || activeProfile?.roomNumber || 'Unassigned'}
          </Text>
        </View>
      </View>

      {/* One-Tap Demo Seeder if DB has no records yet */}
      {isDashboardEmpty && !isLoading ? (
        <Card style={styles.seedCard}>
          <View style={styles.seedHeader}>
            <Ionicons name="sparkles" size={20} color={colors.primaryLight} />
            <Text style={styles.seedTitle}>Initialize Sample Hostel Data</Text>
          </View>
          <Text style={styles.seedDesc}>
            Your student dashboard is currently empty. Tap below to populate sample Room, Roommate, Weekly Mess Menu, Notices, Monthly Expenses, and Complaints.
          </Text>
          <CustomButton
            title="Load Sample Data"
            iconName="cloud-download-outline"
            onPress={() => dispatch(seedStudentDemoThunk())}
            loading={isLoading}
          />
        </Card>
      ) : null}

      {/* Quick KPI Summary Row */}
      <View style={styles.kpiRow}>
        <TouchableOpacity
          style={styles.kpiCard}
          onPress={() => navigation.navigate('Room')}
          activeOpacity={0.8}
        >
          <View style={[styles.kpiIcon, { backgroundColor: '#EFF6FF' }]}>
            <Ionicons name="home" size={20} color={colors.roleStudent} />
          </View>
          <Text style={styles.kpiValue}>
            {room ? `${room.occupants?.length || 0}/${room.capacity}` : '--'}
          </Text>
          <Text style={styles.kpiLabel}>Room Occupancy</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.kpiCard}
          onPress={() => navigation.navigate('Dues & Help')}
          activeOpacity={0.8}
        >
          <View style={[styles.kpiIcon, { backgroundColor: '#ECFDF5' }]}>
            <Ionicons name="wallet" size={20} color={colors.success} />
          </View>
          <Text style={styles.kpiValue}>
            {latestExpense ? `₹${latestExpense.totalAmount}` : '₹0'}
          </Text>
          <Text style={styles.kpiLabel}>
            {latestExpense ? latestExpense.status : 'No Dues'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.kpiCard}
          onPress={() => navigation.navigate('Dues & Help')}
          activeOpacity={0.8}
        >
          <View style={[styles.kpiIcon, { backgroundColor: '#FFFBEB' }]}>
            <Ionicons name="alert-circle" size={20} color={colors.warning} />
          </View>
          <Text style={styles.kpiValue}>{pendingComplaintsCount}</Text>
          <Text style={styles.kpiLabel}>Open Issues</Text>
        </TouchableOpacity>
      </View>

      {/* Today's Mess Menu Highlight */}
      <SectionHeader
        title="Today's Mess Menu"
        actionText="Weekly Menu"
        onActionPress={() => navigation.navigate('Mess & News')}
      />
      <Card>
        {todayMessMenu ? (
          <>
            <View style={styles.messHeader}>
              <Text style={styles.messDay}>{todayMessMenu.dayOfWeek}</Text>
              {todayMessMenu.specialNote ? (
                <StatusBadge label={todayMessMenu.specialNote} />
              ) : null}
            </View>
            <View style={styles.mealRow}>
              <Text style={styles.mealType}>Breakfast:</Text>
              <Text style={styles.mealItems}>{todayMessMenu.breakfast}</Text>
            </View>
            <View style={styles.mealRow}>
              <Text style={styles.mealType}>Lunch:</Text>
              <Text style={styles.mealItems}>{todayMessMenu.lunch}</Text>
            </View>
            <View style={styles.mealRow}>
              <Text style={styles.mealType}>Snacks:</Text>
              <Text style={styles.mealItems}>{todayMessMenu.snacks}</Text>
            </View>
            <View style={[styles.mealRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <Text style={styles.mealType}>Dinner:</Text>
              <Text style={styles.mealItems}>{todayMessMenu.dinner}</Text>
            </View>
          </>
        ) : (
          <Text style={styles.emptyText}>No mess menu available for today.</Text>
        )}
      </Card>

      {/* Latest Hostel Notices */}
      <SectionHeader
        title="Hostel Notices"
        actionText="All Notices"
        onActionPress={() => navigation.navigate('Mess & News')}
      />
      {notices.length > 0 ? (
        notices.slice(0, 2).map((notice) => (
          <Card key={notice._id} style={styles.noticeCard}>
            <View style={styles.noticeTopRow}>
              <StatusBadge label={notice.category} />
              {notice.isPinned ? (
                <View style={styles.pinRow}>
                  <Ionicons name="pin" size={14} color={colors.danger} />
                  <Text style={styles.pinText}>Pinned</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.noticeTitle}>{notice.title}</Text>
            <Text style={styles.noticeBody} numberOfLines={2}>
              {notice.content}
            </Text>
          </Card>
        ))
      ) : (
        <Card>
          <Text style={styles.emptyText}>No active hostel notices.</Text>
        </Card>
      )}

      {/* Recent Complaint History */}
      <SectionHeader
        title="Recent Complaints"
        actionText="History"
        onActionPress={() => navigation.navigate('Dues & Help')}
      />
      {complaints.length > 0 ? (
        complaints.slice(0, 2).map((comp) => (
          <Card key={comp._id}>
            <View style={styles.compTopRow}>
              <Text style={styles.compTitle} numberOfLines={1}>
                {comp.title}
              </Text>
              <StatusBadge label={comp.status} />
            </View>
            <Text style={styles.compMeta}>
              {comp.category} • Priority: {comp.priority}
            </Text>
          </Card>
        ))
      ) : (
        <Card>
          <Text style={styles.emptyText}>No complaints registered yet.</Text>
        </Card>
      )}
    </ScrollView>
  );
};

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
  topBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
  },
  greetingCol: {
    flex: 1,
  },
  greetingLabel: {
    color: '#BFDBFE',
    fontSize: typography.fontSizes.xs,
  },
  studentName: {
    color: '#FFFFFF',
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    marginTop: 2,
  },
  metaText: {
    color: '#DBEAFE',
    fontSize: typography.fontSizes.xs,
    marginTop: 4,
  },
  roomPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    gap: 6,
  },
  roomPillText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.bold,
    fontSize: typography.fontSizes.sm,
  },
  seedCard: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    marginBottom: 12,
  },
  seedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  seedTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
  },
  seedDesc: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  kpiIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  kpiValue: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  kpiLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  messHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  messDay: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
  },
  mealRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  mealType: {
    width: 80,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
    color: colors.textSecondary,
  },
  mealItems: {
    flex: 1,
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textPrimary,
  },
  noticeCard: {
    marginVertical: 5,
  },
  noticeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  pinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pinText: {
    fontSize: 11,
    color: colors.danger,
    fontWeight: typography.fontWeights.semibold,
  },
  noticeTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  noticeBody: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  compTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  compTitle: {
    flex: 1,
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
  },
  compMeta: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 4,
  },
  emptyText: {
    fontSize: typography.fontSizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: 10,
  },
});

export default StudentOverviewScreen;
