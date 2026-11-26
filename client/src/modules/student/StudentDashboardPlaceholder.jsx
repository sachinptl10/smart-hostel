import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../theme/colors';
import { logoutUser } from '../../store/slices/authSlice';
import Card from '../../components/common/Card';
import CustomButton from '../../components/common/CustomButton';

const StudentDashboardPlaceholder = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name || 'Student'}</Text>
        </View>
        <View style={styles.roleBadge}>
          <Ionicons name="school" size={14} color="#FFFFFF" />
          <Text style={styles.roleBadgeText}>STUDENT</Text>
        </View>
      </View>

      {/* Profile Card */}
      <Card style={styles.profileCard}>
        <View style={styles.cardHeader}>
          <Ionicons name="person-circle" size={44} color={colors.primaryLight} />
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>{user?.name}</Text>
            <Text style={styles.cardSubtitle}>{user?.email}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Room No.</Text>
            <Text style={styles.metaValue}>{user?.roomNumber || 'Assigned soon'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Roll No.</Text>
            <Text style={styles.metaValue}>{user?.rollNumber || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Hostel Block</Text>
            <Text style={styles.metaValue}>{user?.hostelBlock || 'Block A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Phone</Text>
            <Text style={styles.metaValue}>{user?.phone || 'N/A'}</Text>
          </View>
        </View>
      </Card>

      {/* Module 2 Preview Notice */}
      <Card style={styles.noticeCard}>
        <View style={styles.noticeHeader}>
          <Ionicons name="sparkles" size={20} color={colors.primaryLight} />
          <Text style={styles.noticeTitle}>Module 1 Authenticated Successfully!</Text>
        </View>
        <Text style={styles.noticeText}>
          You are logged in via role-based authentication. Next up is Module 2 (Student Dashboard: Room information, Roommates, Mess menu, Complaints, and Assets).
        </Text>
      </Card>

      {/* Logout Button */}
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
    backgroundColor: colors.roleStudent,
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
  profileCard: {
    backgroundColor: colors.surface,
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
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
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
    color: colors.primaryLight,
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

export default StudentDashboardPlaceholder;
