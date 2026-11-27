import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../constants/colors';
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

const AttendanceScreen = ({ navigation }) => {
  const dispatch = useDispatch();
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

  const [activeTab, setActiveTab] = useState('daily'); // 'daily' | 'history' | 'leaves'

  // Leave Request Modal
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const todayStr = new Date().toISOString().split('T')[0];
  const [fromDate, setFromDate] = useState(todayStr);
  const [toDate, setToDate] = useState(todayStr);
  const [destination, setDestination] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    dispatch(fetchAttendanceOverview());
  }, [dispatch]);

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
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.container}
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
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.screenTitle}>Attendance & Leaves</Text>
            <Text style={styles.screenSub}>
              Date: {selectedDate} • {isAdmin ? 'Hostel Roster' : 'My Records'}
            </Text>
          </View>
        </View>

        {/* Segmented Control */}
        <View style={styles.segmentContainer}>
          {[
            { key: 'daily', label: 'Daily', icon: 'today-outline' },
            { key: 'history', label: 'History', icon: 'time-outline' },
            { key: 'leaves', label: 'Leaves', icon: 'calendar-outline' },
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
            <CustomButton
              title="Request Leave / Outpass"
              iconName="add-circle-outline"
              onPress={() => setIsLeaveModalOpen(true)}
              style={{ marginBottom: 12 }}
            />

            {leaveRequests.length > 0 ? (
              leaveRequests.map((lv) => (
                <Card key={lv._id} style={{ marginVertical: 6 }}>
                  <View style={styles.rosterTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.studentName}>{lv.destination}</Text>
                      {lv.student?.name ? (
                        <Text style={styles.studentMeta}>
                          {lv.student.name} (Room {lv.student.roomNumber || 'N/A'})
                        </Text>
                      ) : null}
                    </View>
                    <StatusBadge label={lv.status} />
                  </View>

                  <Text style={styles.leaveDates}>
                    {new Date(lv.fromDate).toLocaleDateString()} ➔{' '}
                    {new Date(lv.toDate).toLocaleDateString()}
                  </Text>
                  <Text style={styles.leaveReason}>{lv.reason}</Text>

                  {lv.adminRemarks ? (
                    <Text style={styles.adminRemarks}>
                      Warden Note: {lv.adminRemarks}
                    </Text>
                  ) : null}

                  {isAdmin && lv.status === 'Pending' ? (
                    <View style={styles.leaveActionRow}>
                      <TouchableOpacity
                        style={styles.approveBtn}
                        onPress={() => handleLeaveAction(lv._id, 'Approved')}
                      >
                        <Text style={styles.approveText}>Approve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.rejectBtn}
                        onPress={() => handleLeaveAction(lv._id, 'Rejected')}
                      >
                        <Text style={styles.rejectText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </Card>
              ))
            ) : (
              <Card>
                <Text style={styles.emptyText}>No leave requests found.</Text>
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
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Leave / Outpass</Text>
              <TouchableOpacity onPress={() => setIsLeaveModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.twoCol}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <CustomInput
                    label="From Date (YYYY-MM-DD)"
                    value={fromDate}
                    onChangeText={setFromDate}
                    placeholder="2026-11-28"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomInput
                    label="To Date (YYYY-MM-DD)"
                    value={toDate}
                    onChangeText={setToDate}
                    placeholder="2026-11-30"
                  />
                </View>
              </View>

              <CustomInput
                label="Destination"
                value={destination}
                onChangeText={setDestination}
                placeholder="e.g. Home - Ahmedabad"
              />

              <CustomInput
                label="Reason"
                value={reason}
                onChangeText={setReason}
                placeholder="e.g. Family wedding"
                multiline
              />

              <CustomButton
                title="Submit Leave Request"
                onPress={handleSubmitLeave}
                loading={isSubmitting}
                style={{ marginTop: 8 }}
              />
            </ScrollView>
          </View>
        </View>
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
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  approveText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
    fontSize: 12,
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectText: {
    color: colors.danger,
    fontWeight: typography.fontWeights.semibold,
    fontSize: 12,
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
});

export default AttendanceScreen;
