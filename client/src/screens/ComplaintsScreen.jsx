import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Image,
  RefreshControl,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../constants/colors';
import { BASE_API_URL } from '../config/axiosInstance';
import {
  fetchComplaints,
  fetchMaintenanceStaff,
  assignStaffThunk,
  updateComplaintStatusThunk,
} from '../store/slices/complaintSlice';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import CustomInput from '../components/common/CustomInput';
import CustomButton from '../components/common/CustomButton';
import RegisterComplaintModal from '../components/common/RegisterComplaintModal';

const STATUS_FILTERS = ['All', 'Pending', 'Assigned', 'In Progress', 'Resolved'];

const ComplaintManagementScreen = () => {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);
  const { complaints, summary, maintenanceStaff, isLoading, isSubmitting } =
    useSelector((state) => state.complaints);

  const isAdmin = role === 'admin';
  const isMaintenance = role === 'maintenance';
  const isStudent = role === 'student';

  const [statusFilter, setStatusFilter] = useState('All');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  // Detail modal
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Assign Staff modal (Admin)
  const [assignTarget, setAssignTarget] = useState(null);

  // Resolve / Update Status modal (Admin / Maintenance)
  const [statusTarget, setStatusTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState('In Progress');
  const [resolutionNotes, setResolutionNotes] = useState('');

  useEffect(() => {
    dispatch(fetchComplaints());
    if (isAdmin) {
      dispatch(fetchMaintenanceStaff());
    }
  }, [dispatch, isAdmin]);

  const handleRefresh = () => {
    dispatch(fetchComplaints());
    if (isAdmin) dispatch(fetchMaintenanceStaff());
  };

  const filteredComplaints = complaints.filter((c) =>
    statusFilter === 'All' ? true : c.status === statusFilter
  );

  const handleAssignStaff = async (staffId) => {
    if (!assignTarget) return;
    try {
      await dispatch(
        assignStaffThunk({ id: assignTarget._id, staffId })
      ).unwrap();
      setAssignTarget(null);
      Alert.alert('Assigned', 'Maintenance staff assigned successfully.');
    } catch (err) {
      Alert.alert('Error', err || 'Could not assign staff');
    }
  };

  const openStatusModal = (comp) => {
    setSelectedComplaint(null);
    setStatusTarget(comp);
    setNextStatus(comp.status === 'Resolved' ? 'Resolved' : 'Resolved');
    setResolutionNotes(comp.resolutionNotes || '');
  };

  const handleUpdateStatus = async () => {
    if (!statusTarget) return;
    try {
      await dispatch(
        updateComplaintStatusThunk({
          id: statusTarget._id,
          status: nextStatus,
          resolutionNotes,
        })
      ).unwrap();
      setStatusTarget(null);
      Alert.alert('Updated', `Complaint marked as ${nextStatus}.`);
    } catch (err) {
      Alert.alert('Error', err || 'Could not update complaint status');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.screenTitle}>
              {isMaintenance ? 'Work Orders' : 'Complaints'}
            </Text>
            <Text style={styles.screenSub}>
              {isMaintenance
                ? 'Assigned Maintenance & Repairs'
                : 'Track, Assign & Resolve Hostel Issues'}
            </Text>
          </View>
          {isStudent || isAdmin ? (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => setIsRegisterOpen(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addBtnText}>New</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* KPI Summary */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>{summary.total}</Text>
            <Text style={styles.kpiLab}>Total</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.warning }]}>
              {summary.pending + summary.assigned}
            </Text>
            <Text style={styles.kpiLab}>Open</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.roleAdmin }]}>
              {summary.inProgress}
            </Text>
            <Text style={styles.kpiLab}>Active</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.success }]}>
              {summary.resolved}
            </Text>
            <Text style={styles.kpiLab}>Resolved</Text>
          </View>
        </View>

        {/* Status Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setStatusFilter(st)}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Complaints List */}
        {filteredComplaints.length > 0 ? (
          filteredComplaints.map((comp) => (
            <TouchableOpacity
              key={comp._id}
              activeOpacity={0.85}
              onPress={() => setSelectedComplaint(comp)}
            >
              <Card style={styles.compCard}>
                <View style={styles.topRow}>
                  <StatusBadge label={comp.status} />
                  <StatusBadge label={comp.priority} />
                </View>

                <Text style={styles.compTitle}>{comp.title}</Text>
                <Text style={styles.compDesc} numberOfLines={2}>
                  {comp.description}
                </Text>

                <View style={styles.metaRow}>
                  <Text style={styles.metaText}>
                    Room {comp.roomNumber} • {comp.category}
                  </Text>
                  <Text style={styles.metaText}>
                    {comp.photos?.length > 0 ? `📷 ${comp.photos.length} ` : ''}
                    {new Date(comp.createdAt).toLocaleDateString()}
                  </Text>
                </View>

                {comp.assignedTo ? (
                  <View style={styles.assignedBanner}>
                    <Ionicons
                      name="construct-outline"
                      size={14}
                      color={colors.primaryLight}
                    />
                    <Text style={styles.assignedText}>
                      Staff: {comp.assignedTo.name} (
                      {comp.assignedTo.specialization || 'Maintenance'})
                    </Text>
                  </View>
                ) : null}

                {/* Quick Actions for Admin / Maintenance */}
                {(isAdmin || isMaintenance) && comp.status !== 'Resolved' ? (
                  <View style={styles.actionRow}>
                    {isAdmin ? (
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => setAssignTarget(comp)}
                      >
                        <Ionicons
                          name="person-add-outline"
                          size={14}
                          color={colors.primaryLight}
                        />
                        <Text style={styles.actionBtnText}>
                          {comp.assignedTo ? 'Reassign' : 'Assign Staff'}
                        </Text>
                      </TouchableOpacity>
                    ) : null}

                    <TouchableOpacity
                      style={[styles.actionBtn, styles.resolveActionBtn]}
                      onPress={() => openStatusModal(comp)}
                    >
                      <Ionicons
                        name="checkmark-done-outline"
                        size={14}
                        color="#FFFFFF"
                      />
                      <Text
                        style={[styles.actionBtnText, { color: '#FFFFFF' }]}
                      >
                        Update / Resolve
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <Card>
            <Text style={styles.emptyText}>
              No complaints found for the selected filter.
            </Text>
          </Card>
        )}
      </ScrollView>

      {/* REGISTER COMPLAINT MODAL */}
      <RegisterComplaintModal
        visible={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />

      {/* COMPLAINT DETAIL MODAL */}
      <Modal
        visible={!!selectedComplaint}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedComplaint(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>{selectedComplaint?.title}</Text>
                <Text style={styles.modalSub}>
                  Room {selectedComplaint?.roomNumber} •{' '}
                  {selectedComplaint?.category}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedComplaint(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={[styles.topRow, { marginBottom: 12 }]}>
                <StatusBadge label={selectedComplaint?.status || 'Pending'} />
                <StatusBadge label={selectedComplaint?.priority || 'Medium'} />
              </View>

              <Text style={styles.detailLabel}>Description</Text>
              <Text style={styles.detailText}>
                {selectedComplaint?.description}
              </Text>

              {selectedComplaint?.student ? (
                <View style={styles.infoBlock}>
                  <Text style={styles.detailLabel}>Reported By</Text>
                  <Text style={styles.detailText}>
                    {selectedComplaint.student.name} (Roll:{' '}
                    {selectedComplaint.student.rollNumber || 'N/A'})
                  </Text>
                </View>
              ) : null}

              {selectedComplaint?.assignedTo ? (
                <View style={styles.infoBlock}>
                  <Text style={styles.detailLabel}>Assigned Staff</Text>
                  <Text style={styles.detailText}>
                    {selectedComplaint.assignedTo.name} •{' '}
                    {selectedComplaint.assignedTo.specialization || 'Maintenance'}
                  </Text>
                </View>
              ) : null}

              {selectedComplaint?.resolutionNotes ? (
                <View style={styles.resolvedBox}>
                  <Text style={styles.resolvedLabel}>Resolution Notes</Text>
                  <Text style={styles.detailText}>
                    {selectedComplaint.resolutionNotes}
                  </Text>
                </View>
              ) : null}

              {selectedComplaint?.photos?.length > 0 ? (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.detailLabel}>
                    Attached Photos ({selectedComplaint.photos.length})
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ marginTop: 8 }}
                  >
                    {selectedComplaint.photos.map((uri, idx) => {
                      const serverOrigin = BASE_API_URL.replace(/\/api$/, '');
                      const resolvedUri =
                        uri && uri.startsWith('/uploads')
                          ? `${serverOrigin}${uri}`
                          : uri;
                      return (
                        <Image
                          key={idx}
                          source={{ uri: resolvedUri }}
                          style={styles.detailPhoto}
                        />
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              {(isAdmin || isMaintenance) &&
              selectedComplaint?.status !== 'Resolved' ? (
                <CustomButton
                  title="Update Status / Resolve"
                  onPress={() => openStatusModal(selectedComplaint)}
                  style={{ marginTop: 18 }}
                />
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ASSIGN MAINTENANCE STAFF MODAL (Admin) */}
      <Modal
        visible={!!assignTarget}
        animationType="slide"
        transparent
        onRequestClose={() => setAssignTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Assign Maintenance Staff</Text>
                <Text style={styles.modalSub}>{assignTarget?.title}</Text>
              </View>
              <TouchableOpacity onPress={() => setAssignTarget(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 340 }}>
              {maintenanceStaff.length > 0 ? (
                maintenanceStaff.map((staff) => (
                  <TouchableOpacity
                    key={staff._id}
                    style={styles.staffRow}
                    disabled={isSubmitting}
                    onPress={() => handleAssignStaff(staff._id)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.staffName}>{staff.name}</Text>
                      <Text style={styles.staffMeta}>
                        {staff.specialization || 'General Maintenance'} • ID:{' '}
                        {staff.employeeId || 'N/A'}
                      </Text>
                    </View>
                    <Ionicons
                      name="arrow-forward-circle-outline"
                      size={24}
                      color={colors.primaryLight}
                    />
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.emptyText}>
                  No maintenance staff accounts found. Register a Maintenance Staff user or seed demo users.
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* UPDATE STATUS / RESOLVE MODAL (Admin & Maintenance) */}
      <Modal
        visible={!!statusTarget}
        animationType="slide"
        transparent
        onRequestClose={() => setStatusTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Update Complaint Status</Text>
                <Text style={styles.modalSub}>{statusTarget?.title}</Text>
              </View>
              <TouchableOpacity onPress={() => setStatusTarget(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.detailLabel}>Select New Status</Text>
            <View style={styles.statusChoicesRow}>
              {['Assigned', 'In Progress', 'Resolved'].map((st) => {
                const active = nextStatus === st;
                return (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.statusChoiceChip,
                      active && styles.statusChoiceActive,
                    ]}
                    onPress={() => setNextStatus(st)}
                  >
                    <Text
                      style={[
                        styles.statusChoiceText,
                        active && styles.statusChoiceTextActive,
                      ]}
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <CustomInput
              label="Resolution / Work Notes"
              placeholder="e.g. Replaced faulty regulator and tested fan"
              value={resolutionNotes}
              onChangeText={setResolutionNotes}
              multiline
            />

            <CustomButton
              title={`Save as ${nextStatus}`}
              onPress={handleUpdateStatus}
              loading={isSubmitting}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>
    </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 4,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
    fontSize: typography.fontSizes.sm,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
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
  filterRow: {
    gap: 8,
    paddingBottom: 10,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  compCard: {
    marginVertical: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: 10,
  },
  compDesc: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  metaText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  assignedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accentLight,
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    gap: 6,
  },
  assignedText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: typography.fontWeights.medium,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 5,
  },
  resolveActionBtn: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: typography.fontWeights.semibold,
    color: colors.primaryLight,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    paddingVertical: 18,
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
  modalSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: typography.fontWeights.bold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  detailText: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  infoBlock: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  resolvedBox: {
    marginTop: 12,
    backgroundColor: colors.successLight,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  resolvedLabel: {
    fontSize: 11,
    fontWeight: typography.fontWeights.bold,
    color: '#047857',
    marginBottom: 4,
  },
  detailPhoto: {
    width: 140,
    height: 140,
    borderRadius: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  staffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  staffName: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
  },
  staffMeta: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusChoicesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
    marginBottom: 14,
  },
  statusChoiceChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusChoiceActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  statusChoiceText: {
    fontSize: 12,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  statusChoiceTextActive: {
    color: '#FFFFFF',
  },
});

export default ComplaintManagementScreen;
