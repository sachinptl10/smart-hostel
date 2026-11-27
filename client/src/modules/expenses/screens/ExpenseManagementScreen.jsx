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
  TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../../theme/colors';
import {
  fetchExpenses,
  createExpenseThunk,
  updateExpenseStatusThunk,
  seedExpensesThunk,
} from '../../../store/slices/expenseSlice';
import { fetchStudentsForAllocation } from '../../../store/slices/roomSlice';
import Card from '../../../components/common/Card';
import StatusBadge from '../../../components/common/StatusBadge';
import CustomInput from '../../../components/common/CustomInput';
import CustomButton from '../../../components/common/CustomButton';

const STATUS_FILTERS = ['All', 'Pending', 'Paid', 'Overdue'];

const ExpenseManagementScreen = () => {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);
  const { expenses, summary, isLoading, isSubmitting } = useSelector(
    (state) => state.expenses
  );
  const { students } = useSelector((state) => state.rooms);

  const isAdmin = role === 'admin';

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Create Bill Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [month, setMonth] = useState('December 2026');
  const [hostelFee, setHostelFee] = useState('4500');
  const [messCharge, setMessCharge] = useState('3200');
  const [electricityBill, setElectricityBill] = useState('450');
  const [maintenanceCharge, setMaintenanceCharge] = useState('200');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    dispatch(fetchExpenses());
    if (isAdmin) {
      dispatch(fetchStudentsForAllocation());
    }
  }, [dispatch, isAdmin]);

  const handleRefresh = () => {
    dispatch(fetchExpenses());
    if (isAdmin) dispatch(fetchStudentsForAllocation());
  };

  const filteredExpenses = expenses.filter((exp) => {
    const matchesStatus =
      statusFilter === 'All' ? true : exp.status === statusFilter;
    const matchesSearch = searchQuery.trim()
      ? exp.month.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        exp.student?.name
          ?.toLowerCase()
          .includes(searchQuery.trim().toLowerCase()) ||
        exp.student?.roomNumber
          ?.toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      : true;
    return matchesStatus && matchesSearch;
  });

  const computedTotal =
    (Number(hostelFee) || 0) +
    (Number(messCharge) || 0) +
    (Number(electricityBill) || 0) +
    (Number(maintenanceCharge) || 0);

  const handleCreateExpense = async () => {
    if (!selectedStudentId) {
      Alert.alert('Validation Error', 'Please select a student');
      return;
    }
    if (!month.trim()) {
      Alert.alert('Validation Error', 'Billing month is required');
      return;
    }

    try {
      await dispatch(
        createExpenseThunk({
          studentId: selectedStudentId,
          month: month.trim(),
          hostelFee: Number(hostelFee) || 0,
          messCharge: Number(messCharge) || 0,
          electricityBill: Number(electricityBill) || 0,
          maintenanceCharge: Number(maintenanceCharge) || 0,
          notes: notes.trim(),
        })
      ).unwrap();
      setIsCreateOpen(false);
      setNotes('');
      Alert.alert('Success', 'Monthly expense bill created.');
    } catch (err) {
      Alert.alert('Error', err || 'Could not create expense bill');
    }
  };

  const handleStatusUpdate = (id, status) => {
    Alert.alert(
      'Update Payment Status',
      `Mark this bill as ${status}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await dispatch(
                updateExpenseStatusThunk({
                  id,
                  status,
                  paymentMethod: status === 'Paid' ? 'Online / UPI' : '',
                })
              ).unwrap();
            } catch (err) {
              Alert.alert('Error', err || 'Could not update status');
            }
          },
        },
      ]
    );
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
            <Text style={styles.screenTitle}>Expense Management</Text>
            <Text style={styles.screenSub}>
              Hostel Fees, Mess, Electricity & Maintenance
            </Text>
          </View>
          {isAdmin ? (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                if (!selectedStudentId && students.length > 0) {
                  setSelectedStudentId(students[0]._id);
                }
                setIsCreateOpen(true);
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addBtnText}>New Bill</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Financial KPIs */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>
              ₹{summary.totalBilled.toLocaleString()}
            </Text>
            <Text style={styles.kpiLab}>Total Billed</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.success }]}>
              ₹{summary.totalCollected.toLocaleString()}
            </Text>
            <Text style={styles.kpiLab}>Collected</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.danger }]}>
              ₹{summary.totalPending.toLocaleString()}
            </Text>
            <Text style={styles.kpiLab}>Pending</Text>
          </View>
        </View>

        {/* Category Breakdown Strip */}
        <Card style={styles.catSummaryCard}>
          <Text style={styles.catSummaryTitle}>Category Breakdown</Text>
          <View style={styles.catGrid}>
            <CategoryMini
              icon="bed-outline"
              label="Hostel Fees"
              amount={summary.hostelFeeTotal}
              color={colors.primaryLight}
            />
            <CategoryMini
              icon="restaurant-outline"
              label="Mess Charges"
              amount={summary.messChargeTotal}
              color={colors.success}
            />
            <CategoryMini
              icon="flash-outline"
              label="Electricity"
              amount={summary.electricityTotal}
              color={colors.warning}
            />
            <CategoryMini
              icon="construct-outline"
              label="Maintenance"
              amount={summary.maintenanceTotal}
              color={colors.roleAdmin}
            />
          </View>
        </Card>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search student name, room, or month..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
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

        {/* Empty State / Seeder */}
        {expenses.length === 0 && !isLoading ? (
          <Card style={styles.seedCard}>
            <Text style={styles.seedTitle}>No Bills Recorded Yet</Text>
            <Text style={styles.seedSub}>
              {isAdmin
                ? 'Tap below to generate sample November 2026 bills for students.'
                : 'No expense bills assigned yet.'}
            </Text>
            {isAdmin ? (
              <CustomButton
                title="Load Sample Expense Bills"
                iconName="cloud-download-outline"
                onPress={() => dispatch(seedExpensesThunk())}
                loading={isLoading}
              />
            ) : null}
          </Card>
        ) : null}

        {/* Expense Cards */}
        {filteredExpenses.map((exp) => (
          <Card key={exp._id} style={styles.expCard}>
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.studentName}>
                  {exp.student?.name || 'Resident Student'}
                </Text>
                <Text style={styles.metaText}>
                  {exp.month} • Room {exp.student?.roomNumber || 'N/A'} •{' '}
                  {exp.student?.rollNumber || 'N/A'}
                </Text>
              </View>
              <StatusBadge label={exp.status} />
            </View>

            <View style={styles.divider} />

            <LineRow label="Hostel Fee" value={exp.hostelFee} />
            <LineRow label="Mess Charges" value={exp.messCharge} />
            <LineRow label="Electricity Bill" value={exp.electricityBill} />
            <LineRow label="Maintenance Expenses" value={exp.maintenanceCharge} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>
                ₹{exp.totalAmount.toLocaleString()}
              </Text>
            </View>

            {isAdmin && exp.status !== 'Paid' ? (
              <View style={styles.adminActionRow}>
                <TouchableOpacity
                  style={styles.payBtn}
                  onPress={() => handleStatusUpdate(exp._id, 'Paid')}
                >
                  <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                  <Text style={styles.payBtnText}>Mark as Paid</Text>
                </TouchableOpacity>
                {exp.status !== 'Overdue' ? (
                  <TouchableOpacity
                    style={styles.overdueBtn}
                    onPress={() => handleStatusUpdate(exp._id, 'Overdue')}
                  >
                    <Text style={styles.overdueBtnText}>Mark Overdue</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : null}
          </Card>
        ))}
      </ScrollView>

      {/* CREATE EXPENSE BILL MODAL (Admin) */}
      <Modal
        visible={isCreateOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsCreateOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Student Expense Bill</Text>
              <TouchableOpacity onPress={() => setIsCreateOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Select Student</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, marginBottom: 14 }}
              >
                {students.map((st) => {
                  const active = selectedStudentId === st._id;
                  return (
                    <TouchableOpacity
                      key={st._id}
                      style={[
                        styles.studentChip,
                        active && styles.studentChipActive,
                      ]}
                      onPress={() => setSelectedStudentId(st._id)}
                    >
                      <Text
                        style={[
                          styles.studentChipText,
                          active && styles.studentChipTextActive,
                        ]}
                      >
                        {st.name} ({st.roomNumber || 'No Room'})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <CustomInput
                label="Billing Month"
                value={month}
                onChangeText={setMonth}
                placeholder="e.g. December 2026"
              />

              <View style={styles.twoCol}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <CustomInput
                    label="Hostel Fee (₹)"
                    value={hostelFee}
                    onChangeText={setHostelFee}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomInput
                    label="Mess Charges (₹)"
                    value={messCharge}
                    onChangeText={setMessCharge}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.twoCol}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <CustomInput
                    label="Electricity Bill (₹)"
                    value={electricityBill}
                    onChangeText={setElectricityBill}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomInput
                    label="Maintenance (₹)"
                    value={maintenanceCharge}
                    onChangeText={setMaintenanceCharge}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.previewTotalBox}>
                <Text style={styles.previewTotalLabel}>Calculated Total</Text>
                <Text style={styles.previewTotalValue}>
                  ₹{computedTotal.toLocaleString()}
                </Text>
              </View>

              <CustomInput
                label="Notes (Optional)"
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Monthly hostel & utility charges"
              />

              <CustomButton
                title="Generate Bill"
                onPress={handleCreateExpense}
                loading={isSubmitting}
                style={{ marginTop: 6 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const CategoryMini = ({ icon, label, amount, color }) => (
  <View style={styles.catMiniBox}>
    <Ionicons name={icon} size={18} color={color} />
    <Text style={styles.catMiniAmt}>₹{Number(amount || 0).toLocaleString()}</Text>
    <Text style={styles.catMiniLab}>{label}</Text>
  </View>
);

const LineRow = ({ label, value }) => (
  <View style={styles.lineRow}>
    <Text style={styles.lineLabel}>{label}</Text>
    <Text style={styles.lineVal}>₹{Number(value || 0).toLocaleString()}</Text>
  </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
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
  kpiVal: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  kpiLab: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  catSummaryCard: {
    marginVertical: 6,
    marginBottom: 12,
  },
  catSummaryTitle: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catMiniBox: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catMiniAmt: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: 4,
  },
  catMiniLab: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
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
  expCard: {
    marginVertical: 6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  studentName: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  metaText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  lineLabel: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
  },
  lineVal: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  totalValue: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
  },
  adminActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  payBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.success,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
    fontSize: 12,
  },
  overdueBtn: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overdueBtnText: {
    color: colors.danger,
    fontWeight: typography.fontWeights.semibold,
    fontSize: 12,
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
  fieldLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  studentChip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: colors.border,
  },
  studentChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  studentChipText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  studentChipTextActive: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
  },
  twoCol: {
    flexDirection: 'row',
  },
  previewTotalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.accentLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  previewTotalLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.primary,
  },
  previewTotalValue: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
  },
});

export default ExpenseManagementScreen;
