import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../theme/colors';
import { logoutUser } from '../../store/slices/authSlice';
import Card from '../../components/common/Card';
import CustomButton from '../../components/common/CustomButton';

const MaintenanceDashboardPlaceholder = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Hostel Facility Team,</Text>
          <Text style={styles.userName}>{user?.name || 'Staff'}</Text>
        </View>
        <View style={styles.roleBadge}>
          <Ionicons name="construct" size={14} color="#FFFFFF" />
          <Text style={styles.roleBadgeText}>MAINTENANCE</Text>
        </View>
      </View>

      {/* Staff Profile Details */}
      <Card>
        <View style={styles.cardHeader}>
          <Ionicons name="person-circle" size={44} color={colors.roleMaintenance} />
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>{user?.name}</Text>
            <Text style={styles.cardSubtitle}>{user?.email}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Staff ID</Text>
            <Text style={styles.metaValue}>{user?.employeeId || 'MAINT-007'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Specialization</Text>
            <Text style={styles.metaValue}>{user?.specialization || 'General Maintenance'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Contact Phone</Text>
            <Text style={styles.metaValue}>{user?.phone || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Station</Text>
            <Text style={styles.metaValue}>{user?.hostelBlock || 'Facility Workshop'}</Text>
          </View>
        </View>
      </Card>

      {/* Module 5 / Asset Replacement Preview */}
      <Card style={styles.noticeCard}>
        <View style={styles.noticeHeader}>
          <Ionicons name="build" size={20} color={colors.roleMaintenance} />
          <Text style={styles.noticeTitle}>Maintenance Work Orders</Text>
        </View>
        <Text style={styles.noticeText}>
          Authentication is verified for Maintenance Staff. You will receive assigned complaint work orders with photo attachments, and record asset repairs and replacement logs.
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
    backgroundColor: colors.roleMaintenance,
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
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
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
    color: colors.roleMaintenance,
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

export default MaintenanceDashboardPlaceholder;
