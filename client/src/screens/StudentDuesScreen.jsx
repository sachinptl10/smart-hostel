import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../constants/colors';
import { fetchExpenses } from '../store/slices/expenseSlice';
import { fetchComplaints } from '../store/slices/complaintSlice';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import CustomButton from '../components/common/CustomButton';
import RegisterComplaintModal from '../components/common/RegisterComplaintModal';

const ExpensesComplaintsScreen = () => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { expenses, isLoading: expLoading } = useSelector(
    (state) => state.expenses
  );
  const { complaints, isLoading: compLoading } = useSelector(
    (state) => state.complaints
  );

  const isLoading = expLoading || compLoading;

  useEffect(() => {
    dispatch(fetchExpenses());
    dispatch(fetchComplaints());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchExpenses());
    dispatch(fetchComplaints());
  };

  const [activeTab, setActiveTab] = useState('expenses'); // 'expenses' | 'complaints'
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
          Expenses & Complaints
        </Text>

        {/* Segmented Control */}
        <View
          style={[
            styles.segmentContainer,
            { backgroundColor: theme.surfaceAlt },
          ]}
        >
        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'expenses' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('expenses')}
        >
          <Ionicons
            name="receipt-outline"
            size={16}
            color={activeTab === 'expenses' ? '#FFFFFF' : colors.textSecondary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'expenses' && styles.segmentTextActive,
            ]}
          >
            Monthly Expenses
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'complaints' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('complaints')}
        >
          <Ionicons
            name="construct-outline"
            size={16}
            color={activeTab === 'complaints' ? '#FFFFFF' : colors.textSecondary}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'complaints' && styles.segmentTextActive,
            ]}
          >
            Complaints ({complaints.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'expenses' ? (
        expenses.length > 0 ? (
          expenses.map((exp, idx) => (
            <Animated.View
              key={exp._id}
              entering={FadeInDown.duration(260).delay(idx * 45)}
            >
              <Card style={styles.card}>
              <View style={styles.cardTopRow}>
                <View>
                  <Text style={styles.monthTitle}>{exp.month}</Text>
                  {exp.dueDate ? (
                    <Text style={styles.dueDateText}>
                      Due: {new Date(exp.dueDate).toLocaleDateString()}
                    </Text>
                  ) : null}
                </View>
                <StatusBadge label={exp.status} />
              </View>

              <View style={styles.divider} />

              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Hostel Fee</Text>
                <Text style={styles.breakdownValue}>₹{exp.hostelFee}</Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Mess Charges</Text>
                <Text style={styles.breakdownValue}>₹{exp.messCharge}</Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Electricity Bill</Text>
                <Text style={styles.breakdownValue}>₹{exp.electricityBill}</Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Maintenance</Text>
                <Text style={styles.breakdownValue}>₹{exp.maintenanceCharge}</Text>
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Monthly Amount</Text>
                <Text style={styles.totalValue}>₹{exp.totalAmount}</Text>
              </View>
              </Card>
            </Animated.View>
          ))
        ) : (
          <Card>
            <Text style={styles.emptyText}>No monthly expenses recorded yet.</Text>
          </Card>
        )
      ) : (
        <View>
          <CustomButton
            title="Register New Complaint"
            iconName="add-circle-outline"
            onPress={() => setIsRegisterOpen(true)}
            style={{ marginBottom: 12 }}
          />
          {complaints.length > 0 ? (
            complaints.map((comp, idx) => (
              <Animated.View
                key={comp._id}
                entering={FadeInDown.duration(260).delay(idx * 45)}
              >
                <Card style={styles.card}>
                <View style={styles.cardTopRow}>
                  <StatusBadge label={comp.status} />
                  <StatusBadge label={comp.priority} />
                </View>

                <Text style={styles.compTitle}>{comp.title}</Text>
                <Text style={styles.compDesc}>{comp.description}</Text>

                <View style={styles.compFooter}>
                  <Text style={styles.compMeta}>
                    Category: {comp.category} • Room {comp.roomNumber}
                  </Text>
                  <Text style={styles.compDate}>
                    {comp.photos?.length > 0 ? `📷 ${comp.photos.length} • ` : ''}
                    {new Date(comp.createdAt).toLocaleDateString()}
                  </Text>
                </View>

                {comp.assignedTo ? (
                  <View style={styles.assignedBox}>
                    <Ionicons
                      name="person-outline"
                      size={14}
                      color={colors.primaryLight}
                    />
                    <Text style={styles.assignedText}>
                      Assigned to {comp.assignedTo.name} (
                      {comp.assignedTo.specialization || 'Maintenance'})
                    </Text>
                  </View>
                ) : null}

                {comp.resolutionNotes ? (
                  <View style={[styles.assignedBox, { backgroundColor: colors.successLight }]}>
                    <Ionicons
                      name="checkmark-done-outline"
                      size={14}
                      color={colors.success}
                    />
                    <Text style={[styles.assignedText, { color: '#047857' }]}>
                      Note: {comp.resolutionNotes}
                    </Text>
                  </View>
                ) : null}
                </Card>
              </Animated.View>
            ))
          ) : (
            <Card>
              <Text style={styles.emptyText}>No complaint history found.</Text>
            </Card>
          )}
        </View>
      )}

      <RegisterComplaintModal
        visible={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSuccess={() => dispatch(fetchComplaints())}
      />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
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
  card: {
    marginVertical: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  dueDateText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  breakdownLabel: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  breakdownValue: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  totalValue: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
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
  compFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  compMeta: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  compDate: {
    fontSize: 11,
    color: colors.textMuted,
  },
  assignedBox: {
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
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: typography.fontSizes.sm,
    paddingVertical: 14,
  },
});

export default ExpensesComplaintsScreen;
