import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../constants/colors';
import { registerUser, clearAuthError, setSelectedRoleTab } from '../store/slices/authSlice';
import CustomInput from '../components/common/CustomInput';
import CustomButton from '../components/common/CustomButton';
import RoleSelector from '../components/common/RoleSelector';
import HoneycombLoader from '../components/common/HoneycombLoader';

const SPECIALIZATIONS = [
  'Electrical',
  'Plumbing',
  'Carpentry',
  'AC / HVAC',
  'Civil & Painting',
  'General Maintenance',
];

const RegisterScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { isLoading, error, selectedRoleTab } = useSelector((state) => state.auth);

  // Common form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Student specific fields
  const [rollNumber, setRollNumber] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [hostelBlock, setHostelBlock] = useState('Block A');

  // Staff / Admin specific fields
  const [employeeId, setEmployeeId] = useState('');
  const [specialization, setSpecialization] = useState(SPECIALIZATIONS[0]);

  const [validationErrors, setValidationErrors] = useState({});

  const handleRoleChange = (role) => {
    dispatch(setSelectedRoleTab(role));
    dispatch(clearAuthError());
    setValidationErrors({});
  };

  const validate = () => {
    const errors = {};

    if (!name.trim()) errors.name = 'Full name is required';
    if (!email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email';
    }

    if (!phone.trim()) {
      errors.phone = 'Phone number is required';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (selectedRoleTab === 'student') {
      if (!rollNumber.trim()) errors.rollNumber = 'Roll Number is required';
      if (!roomNumber.trim()) errors.roomNumber = 'Room Number is required';
    } else {
      if (!employeeId.trim()) errors.employeeId = 'Employee ID is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    dispatch(clearAuthError());

    const payload = {
      name: name.trim(),
      email: email.trim(),
      password,
      role: selectedRoleTab,
      phone: phone.trim(),
    };

    if (selectedRoleTab === 'student') {
      payload.rollNumber = rollNumber.trim();
      payload.roomNumber = roomNumber.trim();
      payload.hostelBlock = hostelBlock.trim();
    } else if (selectedRoleTab === 'maintenance') {
      payload.employeeId = employeeId.trim();
      payload.specialization = specialization;
    } else if (selectedRoleTab === 'admin') {
      payload.employeeId = employeeId.trim();
    }

    try {
      await dispatch(registerUser(payload)).unwrap();
    } catch (err) {
      // Error is caught and surfaced in Redux error state
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.keyboardView, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <Animated.View
          entering={FadeInDown.duration(300)}
          style={styles.topHeader}
        >
          <TouchableOpacity
            style={[
              styles.backButton,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={() => {
              dispatch(clearAuthError());
              navigation.goBack();
            }}
          >
            <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
            Create Account
          </Text>
        </Animated.View>

        {/* Card */}
        <Animated.View
          entering={FadeInUp.duration(340).delay(70)}
          style={[
            styles.cardContainer,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.sectionHeader, { color: theme.textPrimary }]}>
            Join Smart Hostel
          </Text>
          <Text style={[styles.sectionSub, { color: theme.textSecondary }]}>
            Register as a Student, Administrator, or Maintenance Staff
          </Text>

          {/* Role Selector */}
          <RoleSelector
            selectedRole={selectedRoleTab}
            onSelectRole={handleRoleChange}
          />

          {/* Error Alert */}
          {error ? (
            <View style={styles.errorAlert}>
              <Ionicons name="alert-circle" size={20} color={colors.danger} />
              <Text style={styles.errorAlertText}>{error}</Text>
            </View>
          ) : null}

          {/* Common Fields */}
          <CustomInput
            label="Full Name"
            placeholder="e.g. Aarav Sharma"
            value={name}
            onChangeText={(txt) => setName(txt)}
            iconName="person-outline"
            error={validationErrors.name}
          />

          <CustomInput
            label="Email Address"
            placeholder="e.g. john@hostel.com"
            value={email}
            onChangeText={(txt) => setEmail(txt)}
            iconName="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            error={validationErrors.email}
          />

          <CustomInput
            label="Contact Phone"
            placeholder="e.g. +91 9876543210"
            value={phone}
            onChangeText={(txt) => setPhone(txt)}
            iconName="call-outline"
            keyboardType="phone-pad"
            error={validationErrors.phone}
          />

          {/* Student Specific Fields */}
          {selectedRoleTab === 'student' ? (
            <>
              <View style={styles.rowTwoCols}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <CustomInput
                    label="Roll Number"
                    placeholder="e.g. CS2026-042"
                    value={rollNumber}
                    onChangeText={(txt) => setRollNumber(txt)}
                    iconName="card-outline"
                    error={validationErrors.rollNumber}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomInput
                    label="Room Number"
                    placeholder="e.g. 204-A"
                    value={roomNumber}
                    onChangeText={(txt) => setRoomNumber(txt)}
                    iconName="home-outline"
                    error={validationErrors.roomNumber}
                  />
                </View>
              </View>

              <CustomInput
                label="Hostel Block"
                placeholder="e.g. Block A, Block B"
                value={hostelBlock}
                onChangeText={(txt) => setHostelBlock(txt)}
                iconName="business-outline"
              />
            </>
          ) : null}

          {/* Admin Specific Fields */}
          {selectedRoleTab === 'admin' ? (
            <CustomInput
              label="Admin / Employee ID"
              placeholder="e.g. ADM-2026"
              value={employeeId}
              onChangeText={(txt) => setEmployeeId(txt)}
              iconName="badge-outline"
              error={validationErrors.employeeId}
            />
          ) : null}

          {/* Maintenance Specific Fields */}
          {selectedRoleTab === 'maintenance' ? (
            <>
              <CustomInput
                label="Staff Employee ID"
                placeholder="e.g. MAINT-007"
                value={employeeId}
                onChangeText={(txt) => setEmployeeId(txt)}
                iconName="badge-outline"
                error={validationErrors.employeeId}
              />

              <View style={styles.specContainer}>
                <Text style={styles.fieldLabel}>Specialization / Trade</Text>
                <View style={styles.chipsWrap}>
                  {SPECIALIZATIONS.map((spec) => {
                    const isSelected = specialization === spec;
                    return (
                      <TouchableOpacity
                        key={spec}
                        style={[
                          styles.chip,
                          isSelected && styles.chipActive,
                        ]}
                        onPress={() => setSpecialization(spec)}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            isSelected && styles.chipTextActive,
                          ]}
                        >
                          {spec}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </>
          ) : null}

          {/* Password Fields */}
          <CustomInput
            label="Password"
            placeholder="At least 6 characters"
            value={password}
            onChangeText={(txt) => setPassword(txt)}
            iconName="lock-closed-outline"
            secureTextEntry
            error={validationErrors.password}
          />

          <CustomInput
            label="Confirm Password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChangeText={(txt) => setConfirmPassword(txt)}
            iconName="lock-closed-outline"
            secureTextEntry
            error={validationErrors.confirmPassword}
          />

          {/* Register Button */}
          <CustomButton
            title={`Complete Registration (${selectedRoleTab})`}
            onPress={handleRegister}
            loading={isLoading}
            style={styles.submitBtn}
          />

          {/* Bottom Login Link */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity
              onPress={() => {
                dispatch(clearAuthError());
                navigation.navigate('Login');
              }}
            >
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>

      <Modal visible={isLoading} transparent animationType="fade">
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <HoneycombLoader
              size={18}
              color={colors.primaryLight}
              label="Creating your account..."
              labelColor={colors.textPrimary}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  cardContainer: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  sectionHeader: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  sectionSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: 8,
  },
  rowTwoCols: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  specContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  chipText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
  },
  errorAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerLight,
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorAlertText: {
    color: colors.danger,
    fontSize: typography.fontSizes.xs,
    marginLeft: 8,
    flex: 1,
  },
  submitBtn: {
    marginTop: 8,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.sm,
  },
  loginLink: {
    color: colors.primaryLight,
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
  },
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingVertical: 26,
    paddingHorizontal: 28,
    alignItems: 'center',
    width: '80%',
    maxWidth: 280,
  },
});

export default RegisterScreen;
