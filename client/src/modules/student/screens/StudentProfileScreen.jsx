import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../../theme/colors';
import { logoutUser } from '../../../store/slices/authSlice';
import { updateStudentProfileThunk } from '../../../store/slices/studentSlice';
import Card from '../../../components/common/Card';
import CustomInput from '../../../components/common/CustomInput';
import CustomButton from '../../../components/common/CustomButton';

const StudentProfileScreen = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile, isUpdating } = useSelector((state) => state.student);

  const activeUser = profile || user;

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(activeUser?.name || '');
  const [phone, setPhone] = useState(activeUser?.phone || '');

  useEffect(() => {
    if (activeUser) {
      setName(activeUser.name || '');
      setPhone(activeUser.phone || '');
    }
  }, [activeUser]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Name cannot be empty');
      return;
    }
    try {
      await dispatch(
        updateStudentProfileThunk({ name: name.trim(), phone: phone.trim() })
      ).unwrap();
      setIsEditing(false);
      Alert.alert('Success', 'Your profile has been updated.');
    } catch (err) {
      Alert.alert('Error', err || 'Could not update profile');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>Student Profile</Text>

      {/* Avatar & Name Header Card */}
      <Card style={styles.heroCard}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitial}>
            {activeUser?.name ? activeUser.name.charAt(0).toUpperCase() : 'S'}
          </Text>
        </View>
        <Text style={styles.heroName}>{activeUser?.name}</Text>
        <Text style={styles.heroEmail}>{activeUser?.email}</Text>
        <View style={styles.rolePill}>
          <Ionicons name="school" size={14} color="#FFFFFF" />
          <Text style={styles.rolePillText}>RESIDENT STUDENT</Text>
        </View>
      </Card>

      {/* Profile Details / Edit Form */}
      <Card>
        <View style={styles.sectionTop}>
          <Text style={styles.cardHeading}>Personal & Hostel Info</Text>
          {!isEditing ? (
            <CustomButton
              title="Edit"
              variant="outline"
              onPress={() => setIsEditing(true)}
              style={styles.smallEditBtn}
            />
          ) : null}
        </View>

        {isEditing ? (
          <View style={{ marginTop: 10 }}>
            <CustomInput
              label="Full Name"
              value={name}
              onChangeText={setName}
              iconName="person-outline"
            />
            <CustomInput
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              iconName="call-outline"
              keyboardType="phone-pad"
            />
            <View style={styles.editActions}>
              <CustomButton
                title="Cancel"
                variant="secondary"
                onPress={() => {
                  setIsEditing(false);
                  setName(activeUser?.name || '');
                  setPhone(activeUser?.phone || '');
                }}
                style={{ flex: 1 }}
              />
              <CustomButton
                title="Save Changes"
                onPress={handleSave}
                loading={isUpdating}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <View style={styles.infoList}>
            <InfoRow
              icon="card-outline"
              label="Roll Number"
              value={activeUser?.rollNumber || 'N/A'}
            />
            <InfoRow
              icon="bed-outline"
              label="Room Number"
              value={activeUser?.roomNumber || 'Unassigned'}
            />
            <InfoRow
              icon="business-outline"
              label="Hostel Block"
              value={activeUser?.hostelBlock || 'Block A'}
            />
            <InfoRow
              icon="call-outline"
              label="Contact Phone"
              value={activeUser?.phone || 'Not provided'}
            />
          </View>
        )}
      </Card>

      {/* Sign Out */}
      <CustomButton
        title="Sign Out"
        variant="danger"
        iconName="log-out-outline"
        onPress={() => dispatch(logoutUser())}
        style={styles.logoutBtn}
      />
    </ScrollView>
  );
};

const InfoRow = ({ icon, label, value }) => (
  <View style={styles.infoRow}>
    <View style={styles.infoLeft}>
      <Ionicons name={icon} size={18} color={colors.textSecondary} />
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
    <Text style={styles.infoValue}>{value}</Text>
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
  screenTitle: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: 14,
  },
  heroCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarInitial: {
    fontSize: 30,
    fontWeight: typography.fontWeights.bold,
    color: '#FFFFFF',
  },
  heroName: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  heroEmail: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    marginTop: 2,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.roleStudent,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginTop: 10,
    gap: 5,
  },
  rolePillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: typography.fontWeights.bold,
  },
  sectionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardHeading: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  smallEditBtn: {
    width: 80,
    height: 36,
    paddingHorizontal: 10,
  },
  infoList: {
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  logoutBtn: {
    marginTop: 16,
  },
});

export default StudentProfileScreen;
