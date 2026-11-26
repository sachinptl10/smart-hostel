import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../theme/colors';
import { logoutUser } from '../../store/slices/authSlice';
import Card from '../../components/common/Card';
import CustomButton from '../../components/common/CustomButton';

const AdminDashboardPlaceholder = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Hostel Administration,</Text>
          <Text style={styles.userName}>{user?.name || 'Admin'}</Text>
        </View>
        <View style={styles.roleBadge}>
          <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
          <Text style={styles.roleBadgeText}>ADMIN</Text>
        </View>
      </View>

      {/* Admin Profile Details */}
      <Card>
        <View style={styles.cardHeader}>
          <Ionicons name="person-circle" size={44} color={colors.roleAdmin} />
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>{user?.name}</Text>
            <Text style={styles.cardSubtitle}>{user?.email}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Employee ID</Text>
            <Text style={styles.metaValue}>{user?.employeeId || 'ADM-CHIEF'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Role</Text>
            <Text style={styles.metaValue}>Hostel Administrator</Text>
          </View>
        </View>
      </Card>

      {/* Admin Modules Preview */}
      <Card style={styles.noticeCard}>
        <View style={styles.noticeHeader}>
          <Ionicons name="apps" size={20} color={colors.roleAdmin} />
          <Text style={styles.noticeTitle}>Admin Control Center</Text>
        </View>
        <Text style={styles.noticeText}>
          Authentication module is complete. The system is ready to connect Room Management (Module 3), Asset Tracking & Replacement (Module 4), Complaint Assignment (Module 5), and the Full Admin Dashboard (Module 10).
        </Text>
      </Card>

      {/* Logout */}
      <CustomButton
        title="Sign Out"
        variant="outline"
        iconName="log-out-outline"
        onPress={() => dispatch(logoutUser())}
        style={styles.logoutBtn}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  userName: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.roleAdmin,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 4,
  },
  roleBadgeText: {
    color: '#FFFFFF',
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardHeaderText: {
    marginLeft: 12,
  },
  cardTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  metaItem: {
    width: '50%',
  },
  metaLabel: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  metaValue: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  noticeCard: {
    backgroundColor: '#F5F3FF',
    borderColor: '#DDD6FE',
    marginVertical: 14,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  noticeTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.roleAdmin,
  },
  noticeText: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  logoutBtn: {
    marginTop: 10,
  },
});

export default AdminDashboardPlaceholder;
