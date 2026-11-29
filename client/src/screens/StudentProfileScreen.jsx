import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../constants/colors';
import { BASE_API_URL } from '../config/axiosInstance';
import { logoutUser } from '../store/slices/authSlice';
import {
  updateStudentProfileThunk,
  uploadProfilePhotoThunk,
} from '../store/slices/studentSlice';
import Card from '../components/common/Card';
import CustomInput from '../components/common/CustomInput';
import CustomButton from '../components/common/CustomButton';
import AnimatedPressable from '../components/common/AnimatedPressable';

const getInitials = (name) => {
  if (!name) return 'SP';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
};

const normalizePhoneToTenDigits = (raw = '') => {
  const digits = String(raw).replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
};

const StudentProfileScreen = () => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { user } = useSelector((state) => state.auth);
  const { profile, isUpdating } = useSelector((state) => state.student);

  const activeUser = profile || user;

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(activeUser?.name || '');
  const [phone, setPhone] = useState(normalizePhoneToTenDigits(activeUser?.phone));

  useEffect(() => {
    if (activeUser && !isEditing) {
      setName(activeUser.name || '');
      setPhone(normalizePhoneToTenDigits(activeUser.phone));
    }
  }, [activeUser, isEditing]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Name cannot be empty');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      Alert.alert(
        'Validation Error',
        'Please enter a valid 10-digit phone number.'
      );
      return;
    }
    try {
      await dispatch(
        updateStudentProfileThunk({ name: name.trim(), phone: cleanPhone })
      ).unwrap();
      setIsEditing(false);
      Alert.alert('Success', 'Your profile has been updated.');
    } catch (err) {
      Alert.alert('Error', err || 'Could not update profile');
    }
  };

  const serverOrigin = BASE_API_URL.replace(/\/api$/, '');
  const rawPhoto = activeUser?.profilePhoto || '';
  const photoUrl = rawPhoto
    ? rawPhoto.startsWith('http')
      ? rawPhoto
      : `${serverOrigin}${rawPhoto}`
    : null;

  const handlePickPhoto = async (source) => {
    try {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permission.status !== 'granted') {
        Alert.alert(
          'Permission Needed',
          `Please allow ${source === 'camera' ? 'camera' : 'photo library'} access to update your profile picture.`
        );
        return;
      }

      const pickerResult =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.7,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.7,
            });

      if (pickerResult.canceled || !pickerResult.assets?.[0]?.uri) {
        return;
      }

      await dispatch(
        uploadProfilePhotoThunk(pickerResult.assets[0].uri)
      ).unwrap();
      Alert.alert('Updated', 'Your profile photo has been updated.');
    } catch (err) {
      Alert.alert('Upload Failed', err || 'Could not update profile photo.');
    }
  };

  const handleOpenPhotoOptions = () => {
    Alert.alert(
      'Update Profile Photo',
      'Choose how you want to set your profile picture',
      [
        { text: 'Take Photo (Camera)', onPress: () => handlePickPhoto('camera') },
        {
          text: 'Choose from Photos',
          onPress: () => handlePickPhoto('gallery'),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={[styles.container, { backgroundColor: theme.background }]}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
        <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
          Student Profile
        </Text>

        {/* Avatar & Name Header Card */}
        <Animated.View entering={FadeInDown.duration(300)}>
          <Card style={styles.heroCard}>
            <AnimatedPressable
              onPress={handleOpenPhotoOptions}
              disabled={isUpdating}
              accessibilityLabel="Change profile photo"
              style={styles.avatarWrap}
            >
              <View
                style={[styles.avatarCircle, { backgroundColor: theme.primary }]}
              >
                {photoUrl ? (
                  <Image
                    source={{ uri: photoUrl }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Text style={styles.avatarInitial}>
                    {getInitials(activeUser?.name)}
                  </Text>
                )}
                {isUpdating ? (
                  <View style={styles.avatarLoadingOverlay}>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  </View>
                ) : null}
              </View>
              <View
                style={[
                  styles.cameraBadge,
                  {
                    backgroundColor: theme.roleStudent,
                    borderColor: theme.surface,
                  },
                ]}
              >
                <Ionicons name="camera" size={14} color="#FFFFFF" />
              </View>
            </AnimatedPressable>
            <Text style={[styles.heroName, { color: theme.textPrimary }]}>
              {activeUser?.name}
            </Text>
            <Text style={[styles.heroEmail, { color: theme.textSecondary }]}>
              {activeUser?.email}
            </Text>
            <View
              style={[styles.rolePill, { backgroundColor: theme.roleStudent }]}
            >
              <Ionicons name="school" size={14} color="#FFFFFF" />
              <Text style={styles.rolePillText}>RESIDENT STUDENT</Text>
            </View>
          </Card>
        </Animated.View>

        {/* Profile Details / Edit Form */}
        <Animated.View entering={FadeInDown.duration(300).delay(80)}>
          <Card>
            <View style={styles.sectionTop}>
              <Text style={[styles.cardHeading, { color: theme.textPrimary }]}>
                Personal & Hostel Info
              </Text>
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
              label="Phone Number (10 digits)"
              value={phone}
              onChangeText={(txt) => setPhone(txt.replace(/\D/g, '').slice(0, 10))}
              placeholder="e.g. 9876543210"
              iconName="call-outline"
              keyboardType="number-pad"
              maxLength={10}
              helperText={`${phone.length}/10 digits`}
            />
            <View style={styles.editActions}>
              <CustomButton
                title="Cancel"
                variant="secondary"
                onPress={() => {
                  setIsEditing(false);
                  setName(activeUser?.name || '');
                  setPhone(normalizePhoneToTenDigits(activeUser?.phone));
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
        </Animated.View>

        {/* Sign Out */}
        <Animated.View entering={FadeInDown.duration(300).delay(150)}>
          <CustomButton
            title="Sign Out"
            variant="danger"
            iconName="log-out-outline"
            onPress={() => dispatch(logoutUser())}
            style={styles.logoutBtn}
          />
        </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const InfoRow = ({ icon, label, value }) => {
  const theme = useThemeColors();
  return (
    <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon} size={18} color={theme.textSecondary} />
        <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
          {label}
        </Text>
      </View>
      <Text style={[styles.infoValue, { color: theme.textPrimary }]}>
        {value}
      </Text>
    </View>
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
  heroCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 10,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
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
