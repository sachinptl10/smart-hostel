import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../constants/colors';
import { SPACING, RADII, SHADOWS } from '../constants/spacing';
import { logoutUser } from '../store/slices/authSlice';
import { fetchAdminDashboard } from '../store/slices/adminSlice';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import SectionHeader from '../components/common/SectionHeader';
import HoneycombLoader from '../components/common/HoneycombLoader';
import AnimatedPressable from '../components/common/AnimatedPressable';
import ExportReportsModal from '../components/admin/ExportReportsModal';

const AdminDashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { user } = useSelector((state) => state.auth);
  const { metrics, recentComplaints, damagedAssetsList, isLoading } =
    useSelector((state) => state.admin);
  const [reportsModalVisible, setReportsModalVisible] = useState(false);

  useEffect(() => {
    dispatch(fetchAdminDashboard());
  }, [dispatch]);

  const kpiCards = [
    {
      label: 'Total Students',
      value: metrics.totalStudents,
      icon: 'people-outline',
      color: colors.primary,
      bg: colors.accentLight,
      route: 'Rooms',
    },
    {
      label: 'Total Rooms',
      value: metrics.totalRooms,
      icon: 'business-outline',
      color: '#4F46E5',
      bg: '#EEF2FF',
      route: 'Rooms',
    },
    {
      label: 'Available Rooms',
      value: metrics.availableRooms,
      icon: 'bed-outline',
      color: colors.success,
      bg: colors.successLight,
      route: 'Rooms',
    },
    {
      label: 'Pending Complaints',
      value: metrics.pendingComplaints,
      icon: 'alert-circle-outline',
      color: colors.warning,
      bg: colors.warningLight,
      route: 'Complaints',
    },
    {
      label: 'Total Assets',
      value: metrics.totalAssets,
      icon: 'cube-outline',
      color: '#0284C7',
      bg: '#E0F2FE',
      route: 'Assets',
    },
    {
      label: 'Damaged Assets',
      value: metrics.damagedAssets,
      icon: 'warning-outline',
      color: colors.danger,
      bg: colors.dangerLight,
      route: 'Assets',
    },
    {
      label: 'Replaced Assets',
      value: metrics.replacedAssets,
      icon: 'swap-horizontal-outline',
      color: colors.roleAdmin,
      bg: '#F5F3FF',
      route: 'Assets',
    },
    {
      label: 'Monthly Expenses',
      value: `₹${(metrics.monthlyExpenses || 0).toLocaleString()}`,
      icon: 'wallet-outline',
      color: colors.successText,
      bg: colors.successLight,
      route: 'Expenses',
    },
  ];

  const quickLinks = [
    { label: 'Rooms', icon: 'bed-outline', route: 'Rooms' },
    { label: 'Assets', icon: 'cube-outline', route: 'Assets' },
    { label: 'Complaints', icon: 'construct-outline', route: 'Complaints' },
    { label: 'Mess', icon: 'restaurant-outline', route: 'Mess' },
    { label: 'Expenses', icon: 'wallet-outline', route: 'Expenses' },
    { label: 'Notices', icon: 'notifications-outline', route: 'Notices' },
    { label: 'Attendance', icon: 'calendar-outline', route: 'Attendance' },
    {
      label: 'Reports',
      icon: 'download-outline',
      onPress: () => setReportsModalVisible(true),
    },
  ];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => dispatch(fetchAdminDashboard())}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Gradient Admin Header */}
        <LinearGradient
          colors={['#1E1B4B', '#5B21B6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroCard, SHADOWS.medium]}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.rolePill}>
              <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
              <Text style={styles.rolePillText}>ADMIN CONTROL</Text>
            </View>

            <TouchableOpacity
              style={styles.logoutIconBtn}
              onPress={() => dispatch(logoutUser())}
              accessibilityRole="button"
              accessibilityLabel="Sign Out"
            >
              <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <Text style={styles.adminName}>{user?.name || 'Admin Warden'}</Text>
          <Text style={styles.adminMeta}>
            ID: {user?.employeeId || 'ADM-2026'} • {user?.email}
          </Text>
        </LinearGradient>

        {/* Quick Module Access */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickScroll}
        >
          {quickLinks.map((ql) => (
            <AnimatedPressable
              key={ql.label}
              style={[
                styles.quickPill,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
              onPress={() =>
                ql.onPress ? ql.onPress() : navigation.navigate(ql.route)
              }
              accessibilityRole="button"
              accessibilityLabel={`Open ${ql.label}`}
            >
              <Ionicons name={ql.icon} size={16} color={theme.roleAdmin} />
              <Text style={[styles.quickPillText, { color: theme.textPrimary }]}>
                {ql.label}
              </Text>
            </AnimatedPressable>
          ))}
        </ScrollView>

        {/* 8 Core KPI Cards (2-Column Grid) */}
        <SectionHeader title="Hostel Overview" />
        {isLoading && metrics.totalRooms === 0 ? (
          <View style={styles.loaderBox}>
            <HoneycombLoader
              size={16}
              color={theme.roleAdmin}
              label="Loading hostel metrics..."
            />
          </View>
        ) : (
          <View style={styles.kpiGrid}>
            {kpiCards.map((kpi, index) => (
              <Animated.View
                key={kpi.label}
                entering={FadeInDown.duration(300).delay(index * 45)}
                style={styles.kpiCardWrap}
              >
                <AnimatedPressable
                  style={[
                    styles.kpiCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                    },
                    SHADOWS.soft,
                  ]}
                  onPress={() => navigation.navigate(kpi.route)}
                  accessibilityLabel={`${kpi.label}: ${kpi.value}`}
                >
                  <View style={[styles.kpiIconBox, { backgroundColor: kpi.bg }]}>
                    <Ionicons name={kpi.icon} size={20} color={kpi.color} />
                  </View>
                  <Text
                    style={[styles.kpiValue, { color: theme.textPrimary }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {kpi.value}
                  </Text>
                  <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>
                    {kpi.label}
                  </Text>
                </AnimatedPressable>
              </Animated.View>
            ))}
          </View>
        )}

        {/* Exportable Monthly Reports Banner */}
        <Animated.View entering={FadeInDown.duration(320).delay(160)}>
          <AnimatedPressable
            onPress={() => setReportsModalVisible(true)}
            style={[
              styles.reportBanner,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
              SHADOWS.soft,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Export Monthly Reports as CSV"
          >
            <View style={styles.reportBannerLeft}>
              <View style={styles.reportIconWrap}>
                <Ionicons
                  name="document-text-outline"
                  size={22}
                  color={theme.roleAdmin}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.reportBannerTitle, { color: theme.textPrimary }]}
                >
                  Export Monthly Reports
                </Text>
                <Text
                  style={[styles.reportBannerSub, { color: theme.textSecondary }]}
                >
                  Fees, Mess, Assets & Attendance CSV
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.reportActionPill,
                { backgroundColor: theme.roleAdmin },
              ]}
            >
              <Ionicons name="share-outline" size={16} color="#FFFFFF" />
              <Text style={styles.reportActionText}>CSV</Text>
            </View>
          </AnimatedPressable>
        </Animated.View>

        {metrics.pendingLeaves > 0 ? (
          <Animated.View entering={FadeInDown.duration(300).delay(180)}>
            <AnimatedPressable
              onPress={() =>
                navigation.navigate('Attendance', { initialTab: 'leaves' })
              }
              style={[
                styles.reportBanner,
                {
                  backgroundColor: theme.warningLight,
                  borderColor: theme.warning,
                },
                SHADOWS.soft,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${metrics.pendingLeaves} pending leave requests, tap to review`}
            >
              <View style={styles.reportBannerLeft}>
                <View
                  style={[
                    styles.reportIconWrap,
                    { backgroundColor: 'rgba(245, 158, 11, 0.2)' },
                  ]}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={22}
                    color={theme.warningText}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.reportBannerTitle,
                      { color: theme.textPrimary },
                    ]}
                  >
                    {metrics.pendingLeaves} Pending Leave{' '}
                    {metrics.pendingLeaves === 1 ? 'Request' : 'Requests'}
                  </Text>
                  <Text
                    style={[
                      styles.reportBannerSub,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Tap to approve or decline student outpass
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.reportActionPill,
                  { backgroundColor: theme.warning },
                ]}
              >
                <Text style={styles.reportActionText}>Review</Text>
              </View>
            </AnimatedPressable>
          </Animated.View>
        ) : null}

        {/* Damaged Assets Needing Replacement */}
        <SectionHeader
          title="Damaged Assets"
          actionText="Manage"
          onActionPress={() => navigation.navigate('Assets')}
        />
        {damagedAssetsList.length > 0 ? (
          damagedAssetsList.map((asset) => (
            <TouchableOpacity
              key={asset._id}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Assets')}
            >
              <Card style={styles.alertCard}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{asset.itemName}</Text>
                    <Text style={styles.itemSub}>
                      {asset.assetId} • Room {asset.roomNumber}
                    </Text>
                  </View>
                  <StatusBadge label={asset.condition} />
                </View>
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <Card>
            <Text style={styles.emptyText}>
              All hostel room assets are in good working condition.
            </Text>
          </Card>
        )}

        {/* Recent Open Complaints */}
        <SectionHeader
          title="Pending Complaints"
          actionText="Assign Staff"
          onActionPress={() => navigation.navigate('Complaints')}
        />
        {recentComplaints.length > 0 ? (
          recentComplaints.map((comp) => (
            <TouchableOpacity
              key={comp._id}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Complaints')}
            >
              <Card style={{ marginVertical: 5 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {comp.title}
                    </Text>
                    <Text style={styles.itemSub}>
                      Room {comp.roomNumber} • {comp.category}
                    </Text>
                  </View>
                  <StatusBadge label={comp.status} />
                </View>
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <Card>
            <Text style={styles.emptyText}>
              No pending complaints at this time.
            </Text>
          </Card>
        )}
      </ScrollView>

      <ExportReportsModal
        visible={reportsModalVisible}
        onClose={() => setReportsModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  heroCard: {
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
    gap: 5,
  },
  rolePillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  logoutIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminName: {
    color: '#FFFFFF',
    fontSize: typography.fontSizes.xl,
    fontWeight: '700',
  },
  adminMeta: {
    color: '#DDD6FE',
    fontSize: 12,
    marginTop: 2,
  },
  quickScroll: {
    gap: 8,
    paddingVertical: 6,
  },
  quickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    gap: 6,
  },
  quickPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  kpiCardWrap: {
    width: '48.3%',
  },
  kpiCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: RADII.md,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  kpiIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: 2,
  },
  alertCard: {
    marginVertical: 5,
    borderColor: '#FCA5A5',
    backgroundColor: '#FFFBFB',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  itemSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 13,
    paddingVertical: 8,
  },
  loaderBox: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportBanner: {
    marginTop: SPACING.md,
    backgroundColor: colors.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 68,
  },
  reportBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
    marginRight: 10,
  },
  reportIconWrap: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportBannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  reportBannerSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  reportActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.roleAdmin,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    gap: 5,
    minHeight: 36,
  },
  reportActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

export default AdminDashboardScreen;
