import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../constants/colors';
import { BASE_API_URL } from '../../config/axiosInstance';
import { complaintApi } from '../../config/complaintApi';
import { createComplaintThunk } from '../../store/slices/complaintSlice';
import CustomInput from './CustomInput';
import CustomButton from './CustomButton';

const CATEGORIES = ['Electrical', 'Plumbing', 'Furniture', 'Cleaning', 'AC', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const RegisterComplaintModal = ({ visible, onClose, onSuccess }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { isSubmitting } = useSelector((state) => state.complaints);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [roomNumber, setRoomNumber] = useState(user?.roomNumber || '');
  const [category, setCategory] = useState('Electrical');
  const [priority, setPriority] = useState('Medium');
  const [photos, setPhotos] = useState([]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const serverOrigin = BASE_API_URL.replace(/\/api$/, '');
  const resolvePhotoUri = (p) =>
    p && p.startsWith('/uploads') ? `${serverOrigin}${p}` : p;

  const handlePickImage = async (useCamera = false) => {
    try {
      const permissionResult = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow camera/gallery access to attach complaint photos.'
        );
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.6,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.6,
          });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setIsUploadingPhoto(true);
        try {
          const uploaded = await complaintApi.uploadPhoto(asset.uri);
          if (uploaded?.url) {
            setPhotos((prev) => [...prev, uploaded.url].slice(0, 3));
          }
        } catch (uploadErr) {
          Alert.alert(
            'Upload Failed',
            uploadErr.message || 'Could not upload photo to server'
          );
        } finally {
          setIsUploadingPhoto(false);
        }
      }
    } catch (error) {
      Alert.alert('Image Error', error.message || 'Could not select image');
    }
  };

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !roomNumber.trim()) {
      Alert.alert(
        'Validation Error',
        'Title, description, and room number are required'
      );
      return;
    }

    try {
      await dispatch(
        createComplaintThunk({
          title: title.trim(),
          description: description.trim(),
          roomNumber: roomNumber.trim(),
          category,
          priority,
          photos,
        })
      ).unwrap();

      setTitle('');
      setDescription('');
      setPhotos([]);
      if (onSuccess) onSuccess();
      onClose();
      Alert.alert('Success', 'Complaint registered successfully.');
    } catch (err) {
      Alert.alert('Error', err || 'Could not register complaint');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Register Complaint</Text>
              <Text style={styles.modalSub}>
                Report an issue with optional photo evidence
              </Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <CustomInput
              label="Complaint Title"
              placeholder="e.g. Ceiling fan not working"
              value={title}
              onChangeText={setTitle}
            />

            <CustomInput
              label="Room Number"
              placeholder="e.g. 104-B"
              value={roomNumber}
              onChangeText={setRoomNumber}
            />

            <CustomInput
              label="Description"
              placeholder="Describe the issue in detail..."
              value={description}
              onChangeText={setDescription}
              multiline
              style={{ marginBottom: 14 }}
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.chipsWrap}>
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Priority</Text>
            <View style={styles.chipsWrap}>
              {PRIORITIES.map((p) => {
                const active = priority === p;
                return (
                  <TouchableOpacity
                    key={p}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setPriority(p)}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Photo Upload Section */}
            <Text style={styles.label}>Attach Photos (Up to 3)</Text>
            <View style={styles.photoBtnRow}>
              <TouchableOpacity
                style={styles.photoPickBtn}
                onPress={() => handlePickImage(false)}
              >
                <Ionicons
                  name="images-outline"
                  size={18}
                  color={colors.primaryLight}
                />
                <Text style={styles.photoPickText}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.photoPickBtn}
                onPress={() => handlePickImage(true)}
              >
                <Ionicons
                  name="camera-outline"
                  size={18}
                  color={colors.primaryLight}
                />
                <Text style={styles.photoPickText}>Camera</Text>
              </TouchableOpacity>
            </View>

            {isUploadingPhoto ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 6 }}>
                <ActivityIndicator size="small" color={colors.primaryLight} />
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  Uploading photo...
                </Text>
              </View>
            ) : null}

            {photos.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.previewScroll}
              >
                {photos.map((uri, idx) => (
                  <View key={idx} style={styles.thumbWrapper}>
                    <Image
                      source={{ uri: resolvePhotoUri(uri) }}
                      style={styles.thumbImage}
                    />
                    <TouchableOpacity
                      style={styles.removePhotoBtn}
                      onPress={() => removePhoto(idx)}
                    >
                      <Ionicons name="close-circle" size={20} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            ) : null}

            <CustomButton
              title="Submit Complaint"
              onPress={handleSubmit}
              loading={isSubmitting}
              style={{ marginTop: 14, marginBottom: 10 }}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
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
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
  label: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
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
  photoBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  photoPickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primaryLight,
    borderStyle: 'dashed',
    backgroundColor: colors.accentLight,
    gap: 6,
  },
  photoPickText: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.semibold,
    color: colors.primaryLight,
  },
  previewScroll: {
    marginVertical: 8,
  },
  thumbWrapper: {
    marginRight: 10,
    position: 'relative',
  },
  thumbImage: {
    width: 76,
    height: 76,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
});

export default RegisterComplaintModal;
