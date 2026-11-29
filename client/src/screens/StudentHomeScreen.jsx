import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../constants/spacing';
import { fetchStudentDashboardData } from '../constants/mockData';
import { fetchMessOverview } from '../store/slices/messSlice';
import { fetchComplaints } from '../store/slices/complaintSlice';
import { fetchNotices } from '../store/slices/noticeSlice';
import { fetchExpenses } from '../store/slices/expenseSlice';

import Header from '../components/student/Header';
import QuickActions from '../components/student/QuickActions';
import StatCard from '../components/student/StatCard';
import MessMenuCard from '../components/student/MessMenuCard';
import NoticeCard from '../components/student/NoticeCard';
import ComplaintCard from '../components/student/ComplaintCard';
import EmptyState from '../components/student/EmptyState';
import SkeletonLoader from '../components/student/SkeletonLoader';
import SampleDataBanner from '../components/student/SampleDataBanner';

const SectionTitleRow = ({ title, actionText, onPressAction }) => {
  const theme = useThemeColors();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
        {title}
      </Text>
      {actionText && onPressAction ? (
        <TouchableOpacity
          onPress={onPressAction}
          style={styles.sectionLinkBtn}
          accessibilityRole="button"
          accessibilityLabel={`${actionText} ${title}`}
        >
          <Text style={[styles.sectionLinkText, { color: theme.primary }]}>
            {actionText}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const StudentOverviewScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const authUser = useSelector((state) => state.auth?.user);
  const liveComplaints = useSelector((state) => state.complaints?.complaints || []);
  const liveNotices = useSelector((state) => state.notices?.notices || []);
  const liveUnreadCount = useSelector((state) => state.notices?.unreadCount || 0);
  const liveExpenses = useSelector((state) => state.expenses?.expenses || []);

  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 2600);
  };

  const loadDashboard = async ({ empty = false, refresh = false } = {}) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    try {
      const [data] = await Promise.all([
        fetchStudentDashboardData({ empty }),
        dispatch(fetchMessOverview()).catch(() => {}),
        dispatch(fetchComplaints()).catch(() => {}),
        dispatch(fetchNotices()).catch(() => {}),
        dispatch(fetchExpenses()).catch(() => {}),
      ]);
      setDashboard(data);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard({ empty: false });
  }, []);

  const handleLoadSampleData = async () => {
    setIsLoadingSample(true);
    try {
      const data = await fetchStudentDashboardData({ empty: false });
      setDashboard(data);
      setBannerDismissed(false);
      showToast('Sample hostel data loaded!');
    } finally {
      setIsLoadingSample(false);
    }
  };

  const student = useMemo(() => {
    if (!dashboard?.student) return authUser;
    return {
      ...dashboard.student,
      ...(authUser?.name ? { name: authUser.name } : {}),
      ...(authUser?.rollNumber ? { rollNumber: authUser.rollNumber } : {}),
      ...(authUser?.roomNumber ? { roomNumber: authUser.roomNumber } : {}),
      ...(authUser?.hostelBlock ? { hostelBlock: authUser.hostelBlock } : {}),
    };
  }, [dashboard, authUser]);

  const room = dashboard?.room || null;
  const todayMenu = dashboard?.todayMenu || null;

  const notices = useMemo(() => {
    if (liveNotices.length > 0) {
      return liveNotices.map((n) => ({
        id: n._id,
        title: n.title,
        content: n.content,
        priority: n.category === 'Urgent' ? 'Urgent' : 'Info',
        date: new Date(n.createdAt).toLocaleDateString(),
        isNew: true,
      }));
    }
    return dashboard?.notices || [];
  }, [liveNotices, dashboard]);

  const dues = useMemo(() => {
    if (liveExpenses.length > 0) {
      const latest = liveExpenses[0];
      return {
        amount: latest.totalAmount || 0,
        status: latest.status === 'Paid' ? 'Clear' : 'Pending',
      };
    }
    return dashboard?.dues || { amount: 0, status: 'Clear' };
  }, [liveExpenses, dashboard]);

  const complaints = useMemo(() => {
    if (liveComplaints.length > 0) {
      return liveComplaints.map((c) => ({
        id: c._id,
        title: c.title,
        category: c.category,
        roomNumber: c.roomNumber,
        status:
          c.status === 'Pending' || c.status === 'Assigned'
            ? 'Open'
            : c.status,
        date: new Date(c.createdAt).toLocaleDateString(),
      }));
    }
    return dashboard?.complaints || [];
  }, [liveComplaints, dashboard]);

  const unreadCount =
    liveNotices.length > 0
      ? liveUnreadCount
      : dashboard?.unreadNoticesCount || 0;

  const isDataEmpty =
    !room && !todayMenu && notices.length === 0 && complaints.length === 0;

  const openIssuesCount = useMemo(
    () => complaints.filter((c) => c.status !== 'Resolved').length,
    [complaints]
  );

  const isDuesPending = dues.status === 'Pending' && dues.amount > 0;

  const handleQuickAction = (key) => {
    switch (key) {
      case 'complaint':
        navigation.navigate('Dues');
        break;
      case 'dues':
        navigation.navigate('Dues');
        break;
      case 'leave':
        navigation.navigate('StudentAttendance', { initialTab: 'leaves' });
        break;
      case 'visitors':
        Alert.alert('Visitors', 'Visitor pass registration will be available soon.');
        break;
      default:
        break;
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      {/* Success Toast */}
      {toastMessage ? (
        <View
          style={[
            styles.toast,
            SHADOWS.medium,
            { backgroundColor: theme.success },
          ]}
          accessibilityLiveRegion="polite"
        >
          <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadDashboard({ refresh: true })}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      >
        {isLoading ? (
          <SkeletonLoader />
        ) : (
          <>
            {/* Gradient Header */}
            <Animated.View entering={FadeInDown.duration(300)}>
              <Header
                student={student}
                roomNumber={room?.roomNumber}
                hostelBlock={room?.hostelBlock}
                unreadCount={unreadCount}
                onPressBell={() => navigation.navigate('Mess')}
                onPressSettings={() => navigation.navigate('Profile')}
                onPressAvatar={() => navigation.navigate('Profile')}
              />
            </Animated.View>

            {/* Compact, Dismissible Sample Data Banner (only when empty) */}
            <SampleDataBanner
              visible={isDataEmpty && !bannerDismissed}
              loading={isLoadingSample}
              onLoadSample={handleLoadSampleData}
              onDismiss={() => setBannerDismissed(true)}
            />

            {/* Quick Actions 4-Icon Grid */}
            <Animated.View entering={FadeInDown.duration(300).delay(60)}>
              <QuickActions onActionPress={handleQuickAction} />
            </Animated.View>

            {/* 3 Tappable Stat Cards */}
            <Animated.View
              entering={FadeInDown.duration(300).delay(120)}
              style={styles.statsRow}
            >
              <StatCard
                icon="bed-outline"
                iconColor={theme.primary}
                iconBg={theme.accentLight}
                value={
                  room ? `${room.occupiedCount}/${room.capacity}` : '--'
                }
                label="Occupancy"
                subLabel={room ? `Room ${room.roomNumber}` : 'Unassigned'}
                onPress={() => navigation.navigate('Room')}
                accessibilityLabel={`Room occupancy ${
                  room ? `${room.occupiedCount} of ${room.capacity}` : 'unassigned'
                }`}
              />

              <StatCard
                icon="wallet-outline"
                iconColor={isDuesPending ? theme.danger : theme.success}
                iconBg={
                  isDuesPending
                    ? 'rgba(239, 68, 68, 0.14)'
                    : 'rgba(16, 185, 129, 0.14)'
                }
                value={
                  isDuesPending
                    ? `₹${dues.amount.toLocaleString()}`
                    : 'All clear'
                }
                valueColor={
                  isDuesPending ? theme.dangerText : theme.successText
                }
                label="Hostel Dues"
                pillText={isDuesPending ? 'Pay now' : 'All clear'}
                pillBg={isDuesPending ? theme.danger : theme.success}
                pillColor="#FFFFFF"
                cardBg={
                  isDuesPending ? theme.dangerLight : theme.successLight
                }
                cardBorder={isDuesPending ? theme.danger : theme.success}
                flexWeight={1.25}
                prominent
                onPress={() => navigation.navigate('Dues')}
                accessibilityLabel={`Hostel dues ${
                  isDuesPending ? `${dues.amount} rupees pending, tap to pay now` : 'all clear'
                }`}
              />

              <StatCard
                icon="alert-circle-outline"
                iconColor={
                  openIssuesCount > 0 ? theme.warning : theme.success
                }
                iconBg={
                  openIssuesCount > 0
                    ? theme.warningLight
                    : theme.successLight
                }
                value={`${openIssuesCount}`}
                label="Open Issues"
                subLabel={
                  openIssuesCount === 0 ? 'All Resolved' : 'Active'
                }
                onPress={() => navigation.navigate('Dues')}
                accessibilityLabel={`${openIssuesCount} open complaints`}
              />
            </Animated.View>

            {/* Today's Mess Menu */}
            <SectionTitleRow
              title="Today's Mess Menu"
              actionText="Weekly menu"
              onPressAction={() => navigation.navigate('WeeklyMenu')}
            />
            <MessMenuCard />

            {/* Hostel Notices */}
            <SectionTitleRow
              title="Hostel Notices"
              actionText="View All"
              onPressAction={() => navigation.navigate('Mess')}
            />
            {notices.length > 0 ? (
              notices.slice(0, 2).map((notice) => (
                <NoticeCard
                  key={notice.id}
                  notice={notice}
                  onPress={() => navigation.navigate('Mess')}
                />
              ))
            ) : (
              <EmptyState
                icon="notifications-off-outline"
                title="No Active Notices"
                message="You're all caught up on hostel announcements."
                actionLabel="Refresh"
                onActionPress={() => loadDashboard({ refresh: true })}
              />
            )}

            {/* Recent Complaints */}
            <SectionTitleRow
              title="Recent Complaints"
              actionText="View All"
              onPressAction={() => navigation.navigate('Dues')}
            />
            {complaints.length > 0 ? (
              complaints.slice(0, 3).map((comp) => (
                <ComplaintCard
                  key={comp.id}
                  complaint={comp}
                  onPress={() => navigation.navigate('Dues')}
                />
              ))
            ) : (
              <EmptyState
                icon="construct-outline"
                title="No Complaints Raised"
                message="Everything in your room looks good. Need help?"
                actionLabel="Raise Complaint"
                onActionPress={() => navigation.navigate('Dues')}
              />
            )}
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
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xl,
  },
  toast: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.md,
    right: SPACING.md,
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    gap: SPACING.xs,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    ...TYPE_SCALE.title,
  },
  sectionLinkBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
  },
  sectionLinkText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default StudentOverviewScreen;
