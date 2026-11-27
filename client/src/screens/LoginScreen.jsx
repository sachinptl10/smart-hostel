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
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import HoneycombLoader from '../components/common/HoneycombLoader';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../constants/colors';
import { loginUser, clearAuthError, setSelectedRoleTab } from '../store/slices/authSlice';
import CustomInput from '../components/common/CustomInput';
import CustomButton from '../components/common/CustomButton';
import RoleSelector from '../components/common/RoleSelector';
import AnimatedPressable from '../components/common/AnimatedPressable';

const DEMO_CREDENTIALS = {
  student: { email: 'student@hostel.com', password: 'password123' },
  admin: { email: 'admin@hostel.com', password: 'password123' },
  maintenance: { email: 'maintenance@hostel.com', password: 'password123' },
};

const LoginScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { isLoading, error, selectedRoleTab } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const handleRoleChange = (role) => {
    dispatch(setSelectedRoleTab(role));
    dispatch(clearAuthError());
  };

  const handleQuickDemoFill = () => {
    const creds = DEMO_CREDENTIALS[selectedRoleTab];
    if (creds) {
      setEmail(creds.email);
      setPassword(creds.password);
      setValidationErrors({});
    }
  };

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    dispatch(clearAuthError());
    try {
      await dispatch(
        loginUser({
          email: email.trim(),
          password,
          role: selectedRoleTab,
        })
      ).unwrap();
    } catch (err) {
      // Handled in Redux error state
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
        {/* Branding Hero Banner */}
        <Animated.View
          entering={FadeInDown.duration(360)}
          style={styles.heroSection}
        >
          <LinearGradient
            colors={[theme.headerGradientStart, theme.headerGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoBadge}
          >
            <Ionicons name="business" size={38} color="#FFFFFF" />
          </LinearGradient>
          <Text style={[styles.brandTitle, { color: theme.textPrimary }]}>
            Smart Hostel
          </Text>
          <Text style={[styles.brandSubtitle, { color: theme.textSecondary }]}>
            Management, Room Allocation & Asset Tracking
          </Text>
        </Animated.View>

        {/* Main Card */}
        <Animated.View
          entering={FadeInUp.duration(380).delay(80)}
          style={[
            styles.cardContainer,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={[styles.sectionHeader, { color: theme.textPrimary }]}>
            Sign In
          </Text>
          <Text style={[styles.sectionSub, { color: theme.textSecondary }]}>
            Select your role and enter your account credentials
          </Text>

          {/* Role-based Selector */}
          <RoleSelector
            selectedRole={selectedRoleTab}
            onSelectRole={handleRoleChange}
          />

          {/* Demo Quick-Fill Pill */}
          <AnimatedPressable
            style={[
              styles.demoPill,
              {
                backgroundColor: theme.accentLight,
                borderColor: theme.border,
              },
            ]}
            onPress={handleQuickDemoFill}
            accessibilityLabel={`Autofill ${selectedRoleTab} demo credentials`}
          >
            <Ionicons name="flash-outline" size={16} color={theme.primary} />
            <Text style={[styles.demoPillText, { color: theme.primary }]}>
              Autofill {selectedRoleTab.toUpperCase()} demo credentials
            </Text>
          </AnimatedPressable>

          {/* Error Banner */}
          {error ? (
            <View style={styles.errorAlert}>
              <Ionicons name="alert-circle" size={20} color={colors.danger} />
              <Text style={styles.errorAlertText}>{error}</Text>
            </View>
          ) : null}

          {/* Input Fields */}
          <CustomInput
            label="Email Address"
            placeholder="e.g. yourname@hostel.com"
            value={email}
            onChangeText={(txt) => {
              setEmail(txt);
              if (validationErrors.email) {
                setValidationErrors((prev) => ({ ...prev, email: null }));
              }
            }}
            iconName="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            error={validationErrors.email}
          />

          <CustomInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={(txt) => {
              setPassword(txt);
              if (validationErrors.password) {
                setValidationErrors((prev) => ({ ...prev, password: null }));
              }
            }}
            iconName="lock-closed-outline"
            secureTextEntry
            error={validationErrors.password}
          />

          {/* Sign In Button */}
          <CustomButton
            title={`Login as ${selectedRoleTab.charAt(0).toUpperCase() + selectedRoleTab.slice(1)}`}
            onPress={handleLogin}
            loading={isLoading}
            style={styles.submitBtn}
          />

          {/* Register Link */}
          <View style={styles.footerRow}>
            <Text style={[styles.footerText, { color: theme.textSecondary }]}>
              New to Smart Hostel?{' '}
            </Text>
            <TouchableOpacity
              onPress={() => {
                dispatch(clearAuthError());
                navigation.navigate('Register');
              }}
              accessibilityRole="button"
              accessibilityLabel="Create an Account"
            >
              <Text style={[styles.registerLink, { color: theme.primary }]}>
                Create an Account
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Modern Loading Overlay */}
      <Modal visible={isLoading} transparent animationType="fade">
        <View style={styles.loadingOverlay}>
          <View
            style={[
              styles.loadingCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <HoneycombLoader size={18} color={theme.primary} />
            <Text style={[styles.loadingTitle, { color: theme.textPrimary }]}>
              Signing you in...
            </Text>
            <Text style={[styles.loadingSub, { color: theme.textSecondary }]}>
              Connecting to Smart Hostel portal
            </Text>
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
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 30,
    justifyContent: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  brandTitle: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.primaryDark,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 280,
  },
  cardContainer: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 22,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: colors.border,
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
    marginBottom: 10,
  },
  demoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentLight,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  demoPillText: {
    color: colors.accent,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    marginLeft: 6,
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
    marginTop: 6,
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
  registerLink: {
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
    paddingVertical: 24,
    paddingHorizontal: 28,
    alignItems: 'center',
    width: '80%',
    maxWidth: 280,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  loadingTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: 14,
  },
  loadingSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
});

export default LoginScreen;
