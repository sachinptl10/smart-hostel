import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  RefreshControl,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../constants/colors';
import {
  fetchAttendanceOverview,
  markAttendanceThunk,
  createLeaveRequestThunk,
  updateLeaveStatusThunk,
  seedAttendanceThunk,
} from '../store/slices/attendanceSlice';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import CustomInput from '../components/common/CustomInput';
import CustomButton from '../components/common/CustomButton';
import AnimatedPressable from '../components/common/AnimatedPressable';

const getLocalDateStr = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const AttendanceScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { role } = useSelector((state) => state.auth);
  const {
    selectedDate,
    todayRecord,
    dailyRoster,
    history,
    summary,
    leaveRequests,
    isLoading,
    isSubmitting,
  } = useSelector((state) => state.attendance);

  const isAdmin = role === 'admin';
  const canGoBack = navigation && navigation.canGoBack && navigation.canGoBack();

  const [activeTab, setActiveTab] = useState(
    route?.params?.initialTab || 'daily'
  ); // 'daily' | 'history' | 'leaves'

  // Leave Request Modal
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const todayStr = getLocalDateStr();
  const [fromDate, setFromDate] = useState(todayStr);
  const [toDate, setToDate] = useState(todayStr);
  const [destination, setDestination] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (route?.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    }
  }, [route?.params?.initialTab]);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchAttendanceOverview());
    }, [dispatch])
  );

  const pendingLeavesCount = leaveRequests.filter(
    (l) => l.status === 'Pending'
  ).length;

  const handleMarkStatus = async (studentId, status) => {
    try {
      await dispatch(
        markAttendanceThunk({
          studentId,
          date: selectedDate,
          status,
        })
      ).unwrap();
    } catch (err) {
      Alert.alert('Error', err || 'Could not mark attendance');
    }
  };

  const handleSubmitLeave = async () => {
    if (!fromDate.trim() || !toDate.trim() || !destination.trim() || !reason.trim()) {
      Alert.alert('Validation Error', 'All leave request fields are required');
      return;
    }
    try {
      await dispatch(
        createLeaveRequestThunk({
          fromDate: fromDate.trim(),
          toDate: toDate.trim(),
          destination: destination.trim(),
          reason: reason.trim(),
        })
      ).unwrap();
      setIsLeaveModalOpen(false);
      setDestination('');
      setReason('');
      Alert.alert('Submitted', 'Leave request sent for warden approval.');
    } catch (err) {
      Alert.alert('Error', err || 'Could not submit leave request');
    }
  };

  const handleLeaveAction = (id, status) => {
    Alert.alert(
      `${status} Leave`,
      `Are you sure you want to mark this leave request as ${status}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: status,
          onPress: async () => {
            try {
              await dispatch(
                updateLeaveStatusThunk({
                  id,
                  status,
                  adminRemarks:
                    status === 'Approved'
                      ? 'Approved by Hostel Warden'
                      : 'Declined by Hostel Administration',
                })
              ).unwrap();
            } catch (err) {
              Alert.alert('Error', err || 'Could not update leave status');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => dispatch(fetchAttendanceOverview())}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          {canGoBack ? (
            <TouchableOpacity
              style={[styles.backBtn, { backgroundColor: theme.surface }]}
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={22} color={theme.textPrimary} />
            </TouchableOpacity>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
              Attendance & Leaves
            </Text>
            <Text style={[styles.screenSub, { color: theme.textSecondary }]}>
              Date: {selectedDate} • {isAdmin ? 'Hostel Roster' : 'My Records'}
            </Text>
          </View>
        </View>

        {/* Segmented Control */}
        <View
          style={[
            styles.segmentContainer,
            { backgroundColor: theme.surfaceAlt },
          ]}
        >
          {[
            { key: 'daily', label: 'Daily', icon: 'today-outline' },
            { key: 'history', label: 'History', icon: 'time-outline' },
            {
              key: 'leaves',
              label:
                pendingLeavesCount > 0
                  ? `Leaves (${pendingLeavesCount})`
                  : 'Leaves',
              icon: 'calendar-outline',
            },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={active ? '#FFFFFF' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.segmentText,
                    active && styles.segmentTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* TAB 1: DAILY ATTENDANCE */}
        {activeTab === 'daily' ? (
          isAdmin ? (
            <View>
              <View style={styles.kpiRow}>
                <View style={styles.kpiBox}>
                  <Text style={styles.kpiVal}>{summary.totalStudents || 0}</Text>
                  <Text style={styles.kpiLab}>Students</Text>
                </View>
                <View style={styles.kpiBox}>
                  <Text style={[styles.kpiVal, { color: colors.success }]}>
                    {summary.presentToday || 0}
                  </Text>
                  <Text style={styles.kpiLab}>Present</Text>
                </View>
                <View style={styles.kpiBox}>
                  <Text style={[styles.kpiVal, { color: colors.warning }]}>
                    {summary.pendingLeaves || 0}
                  </Text>
                  <Text style={styles.kpiLab}>Leaves</Text>
                </View>
              </View>

              {dailyRoster.map((item) => (
                <Card key={item.student._id} style={{ marginVertical: 6 }}>
                  <View style={styles.rosterTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.studentName}>
                        {item.student.name}
                      </Text>
                      <Text style={styles.studentMeta}>
                        Room {item.student.roomNumber || 'N/A'} •{' '}
                        {item.student.rollNumber || 'N/A'}
                      </Text>
                    </View>
                    <StatusBadge label={item.status} />
                  </View>

                  <View style={styles.markRow}>
                    {['Present', 'Absent', 'Late'].map((st) => {
                      const active = item.status === st;
                      return (
                        <TouchableOpacity
                          key={st}
                          disabled={isSubmitting}
                          style={[
                            styles.markBtn,
                            active && styles.markBtnActive,
                          ]}
                          onPress={() => handleMarkStatus(item.student._id, st)}
                        >
                          <Text
                            style={[
                              styles.markBtnText,
                              active && styles.markBtnTextActive,
                            ]}
                          >
                            {st}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </Card>
              ))}
            </View>
          ) : (
            <View>
              <Card style={styles.studentHero}>
                <View style={styles.heroRow}>
                  <View>
                    <Text style={styles.heroLabel}>Today's Status</Text>
                    <Text style={styles.heroDate}>{selectedDate}</Text>
                  </View>
                  <StatusBadge
                    label={todayRecord ? todayRecord.status : 'Unmarked'}
                  />
                </View>
                <View style={styles.divider} />
                <View style={styles.kpiRow}>
                  <View style={styles.miniStat}>
                    <Text style={[styles.kpiVal, { color: colors.primaryLight }]}>
                      {summary.attendancePercentage ?? 100}%
                    </Text>
                    <Text style={styles.kpiLab}>Attendance Rate</Text>
                  </View>
                  <View style={styles.miniStat}>
                    <Text style={[styles.kpiVal, { color: colors.success }]}>
                      {summary.presentDays || 0}
                    </Text>
                    <Text style={styles.kpiLab}>Present Days</Text>
                  </View>
                  <View style={styles.miniStat}>
                    <Text style={[styles.kpiVal, { color: colors.danger }]}>
                      {summary.absentDays || 0}
                    </Text>
                    <Text style={styles.kpiLab}>Absent Days</Text>
                  </View>
                </View>
              </Card>

              {history.length === 0 && !isLoading ? (
                <Card style={styles.seedCard}>
                  <Text style={styles.seedTitle}>No Attendance History Yet</Text>
                  <Text style={styles.seedSub}>
                    Load sample 5-day attendance records and a sample leave request.
                  </Text>
                  <CustomButton
                    title="Load Sample Attendance"
                    iconName="cloud-download-outline"
                    onPress={() => dispatch(seedAttendanceThunk())}
                  />
                </Card>
              ) : null}
            </View>
          )
        ) : null}

        {/* TAB 2: ATTENDANCE HISTORY */}
        {activeTab === 'history' ? (
          <View>
            {history.length === 0 && !isLoading ? (
              <Card style={styles.seedCard}>
                <Text style={styles.seedTitle}>No Attendance History</Text>
                <Text style={styles.seedSub}>
                  Tap below to seed sample attendance records for testing.
                </Text>
                <CustomButton
                  title="Load Sample Attendance"
                  iconName="cloud-download-outline"
                  onPress={() => dispatch(seedAttendanceThunk())}
                />
              </Card>
            ) : (
              history.map((rec) => (
                <Card key={rec._id} style={{ marginVertical: 5 }}>
                  <View style={styles.historyRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.historyDate}>
                        {rec.student?.name
                          ? `${rec.student.name} • `
                          : ''}
                        {rec.date}
                      </Text>
                      {rec.remarks ? (
                        <Text style={styles.historyRemarks}>{rec.remarks}</Text>
                      ) : null}
                    </View>
                    <StatusBadge label={rec.status} />
                  </View>
                </Card>
              ))
            )}
          </View>
        ) : null}

        {/* TAB 3: LEAVE REQUESTS */}
        {activeTab === 'leaves' ? (
          <View>
            {!isAdmin ? (
              <CustomButton
                title="Request Leave / Outpass"
                iconName="add-circle-outline"
                onPress={() => setIsLeaveModalOpen(true)}
                style={{ marginBottom: 12 }}
              />
            ) : null}

            {leaveRequests.length > 0 ? (
              leaveRequests.map((lv, idx) => (
                <Animated.View
                  key={lv._id}
                  entering={FadeInDown.duration(260).delay(idx * 40)}
                >
                  <Card style={{ marginVertical: 6 }}>
                    <View style={styles.rosterTop}>
                      <View style={{ flex: 1, marginRight: 8 }}>
                        <Text
                          style={[
                            styles.studentName,
                            { color: theme.textPrimary },
                          ]}
                        >
                          {lv.destination}
                        </Text>
                        {lv.student?.name ? (
                          <Text
                            style={[
                              styles.studentMeta,
                              { color: theme.textSecondary },
                            ]}
                          >
                            {lv.student.name} (Room{' '}
                            {lv.student.roomNumber || 'N/A'})
                          </Text>
                        ) : null}
                      </View>
                      <StatusBadge label={lv.status} />
                    </View>

                    <Text
                      style={[styles.leaveDates, { color: theme.primary }]}
                    >
                      {new Date(lv.fromDate).toLocaleDateString()} ➔{' '}
                      {new Date(lv.toDate).toLocaleDateString()}
                    </Text>
                    <Text
                      style={[
                        styles.leaveReason,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {lv.reason}
                    </Text>

                    {lv.status === 'Approved' ? (
                      <View
                        style={[
                          styles.statusNoteBox,
                          { backgroundColor: theme.successLight },
                        ]}
                      >
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color={theme.successText}
                        />
                        <Text
                          style={[
                            styles.statusNoteText,
                            { color: theme.successText },
                          ]}
                        >
                          {lv.adminRemarks || 'Approved by Hostel Warden'}
                        </Text>
                      </View>
                    ) : lv.status === 'Rejected' ? (
                      <View
                        style={[
                          styles.statusNoteBox,
                          { backgroundColor: theme.dangerLight },
                        ]}
                      >
                        <Ionicons
                          name="close-circle"
                          size={16}
                          color={theme.dangerText}
                        />
                        <Text
                          style={[
                            styles.statusNoteText,
                            { color: theme.dangerText },
                          ]}
                        >
                          {lv.adminRemarks ||
                            'Declined by Hostel Administration'}
                        </Text>
                      </View>
                    ) : lv.adminRemarks ? (
                      <Text style={styles.adminRemarks}>
                        Warden Note: {lv.adminRemarks}
                      </Text>
                    ) : null}

                    {isAdmin && lv.status === 'Pending' ? (
                      <View style={styles.leaveActionRow}>
                        <AnimatedPressable
                          containerStyle={{ flex: 1 }}
                          style={styles.approveBtn}
                          disabled={isSubmitting}
                          onPress={() => handleLeaveAction(lv._id, 'Approved')}
                          accessibilityLabel={`Approve leave for ${lv.student?.name || 'student'}`}
                        >
                          <Text style={styles.approveText}>Approve</Text>
                        </AnimatedPressable>
                        <AnimatedPressable
                          containerStyle={{ flex: 1 }}
                          style={styles.rejectBtn}
                          disabled={isSubmitting}
                          onPress={() => handleLeaveAction(lv._id, 'Rejected')}
                          accessibilityLabel={`Reject leave for ${lv.student?.name || 'student'}`}
                        >
                          <Text style={styles.rejectText}>Reject</Text>
                        </AnimatedPressable>
                      </View>
                    ) : null}
                  </Card>
                </Animated.View>
              ))
            ) : (
              <Card>
                <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                  No leave requests found.
                </Text>
              </Card>
            )}
          </View>
        ) : null}
      </ScrollView>

      {/* REQUEST LEAVE MODAL */}
      <Modal
        visible={isLeaveModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsLeaveModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View
            style={[styles.modalCard, { backgroundColor: theme.surface }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                Request Leave / Outpass
              </Text>
              <TouchableOpacity
                onPress={() => setIsLeaveModalOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close leave request modal"
              >
                <Ionicons name="close" size={24} color={theme.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Quick Date Presets */}
              <Text
                style={[styles.presetLabel, { color: theme.textSecondary }]}
              >
                Quick Select Duration
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.presetRow}
              >
                {[
                  { label: 'Today Only', startOffset: 0, days: 0 },
                  { label: 'Tomorrow', startOffset: 1, days: 0 },
                  { label: '2 Days', startOffset: 0, days: 1 },
                  { label: '3 Days', startOffset: 0, days: 2 },
                  { label: '1 Week', startOffset: 0, days: 6 },
                ].map((preset) => (
                  <TouchableOpacity
                    key={preset.label}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor: theme.accentLight,
                        borderColor: theme.border,
                      },
                    ]}
                    onPress={() => {
                      const s = new Date();
                      s.setDate(s.getDate() + preset.startOffset);
                      const e = new Date(s);
                      e.setDate(s.getDate() + preset.days);
                      setFromDate(getLocalDateStr(s));
                      setToDate(getLocalDateStr(e));
                    }}
                  >
                    <Text
                      style={[styles.presetChipText, { color: theme.primary }]}
                    >
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.twoCol}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <CustomInput
                    label="From Date (YYYY-MM-DD)"
                    value={fromDate}
                    onChangeText={setFromDate}
                    placeholder="2026-11-30"
                    keyboardType="numbers-and-punctuation"
                    autoCapitalize="none"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomInput
                    label="To Date (YYYY-MM-DD)"
                    value={toDate}
                    onChangeText={setToDate}
                    placeholder="2026-12-02"
                    keyboardType="numbers-and-punctuation"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <CustomInput
                label="Destination"
                value={destination}
                onChangeText={setDestination}
                placeholder="e.g. Home - Ahmedabad"
                autoCapitalize="words"
              />

              <CustomInput
                label="Reason"
                value={reason}
                onChangeText={setReason}
                placeholder="e.g. Family wedding"
                autoCapitalize="sentences"
                multiline
              />

              <CustomButton
                title="Submit Leave Request"
                onPress={handleSubmitLeave}
                loading={isSubmitting}
                style={{ marginTop: 8, marginBottom: 12 }}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    padding: 16,
    paddingBottom: 30,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  backBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  screenTitle: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  screenSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 5,
  },
  segmentBtnActive: {
    backgroundColor: colors.primaryLight,
  },
  segmentText: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniStat: {
    flex: 1,
    alignItems: 'center',
  },
  kpiVal: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  kpiLab: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  rosterTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  studentName: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  studentMeta: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  markRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  markBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  markBtnActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  markBtnText: {
    fontSize: 12,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  markBtnTextActive: {
    color: '#FFFFFF',
  },
  studentHero: {
    marginBottom: 12,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  heroDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  seedCard: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  seedTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
    marginBottom: 4,
  },
  seedSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyDate: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
  },
  historyRemarks: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  leaveDates: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.primaryLight,
    marginTop: 6,
  },
  leaveReason: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  adminRemarks: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 6,
    fontStyle: 'italic',
  },
  leaveActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  approveBtn: {
    flex: 1,
    backgroundColor: colors.success,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approveText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
    fontSize: 13,
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectText: {
    color: colors.danger,
    fontWeight: typography.fontWeights.semibold,
    fontSize: 13,
  },
  statusNoteBox: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusNoteText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    paddingVertical: 16,
    fontSize: typography.fontSizes.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  twoCol: {
    flexDirection: 'row',
  },
  presetLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  presetRow: {
    gap: 8,
    paddingBottom: 12,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
});

export default AttendanceScreen;
