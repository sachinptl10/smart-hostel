import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../constants/colors';
import { fetchStudentDashboard } from '../store/slices/studentSlice';
import {
  fetchRooms,
  fetchSwapRequests,
  createSwapRequestThunk,
} from '../store/slices/roomSlice';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import SectionHeader from '../components/common/SectionHeader';
import CustomInput from '../components/common/CustomInput';
import CustomButton from '../components/common/CustomButton';

const ROOM_TYPES = ['Any', 'Single', 'Double', 'Triple', 'AC Double'];

const RoomDetailsScreen = () => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { room, roommates, isLoading } = useSelector((state) => state.student);
  const { rooms, swapRequests, isSubmitting } = useSelector(
    (state) => state.rooms
  );

  const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [preferredRoomType, setPreferredRoomType] = useState('Any');
  const [reason, setReason] = useState('');

  useEffect(() => {
    dispatch(fetchRooms({ status: 'Available' }));
    dispatch(fetchSwapRequests());
  }, [dispatch]);

  const availableRooms = rooms.filter(
    (r) =>
      r.status === 'Available' &&
      (r.occupants?.length || 0) < r.capacity &&
      r.roomNumber !== room?.roomNumber
  );

  const handleSubmitSwap = async () => {
    if (!reason.trim()) {
      Alert.alert('Validation Error', 'Please provide a reason for room change');
      return;
    }
    try {
      await dispatch(
        createSwapRequestThunk({
          requestedRoomId: selectedRoomId || null,
          preferredRoomType,
          reason: reason.trim(),
        })
      ).unwrap();
      setIsSwapModalOpen(false);
      setReason('');
      setSelectedRoomId('');
      Alert.alert(
        'Request Sent',
        'Your room change request has been sent to the hostel warden.'
      );
    } catch (err) {
      Alert.alert('Error', err || 'Failed to submit room change request');
    }
  };

  const occupancyPercent = room
    ? Math.min(100, Math.round(((room.occupants?.length || 0) / room.capacity) * 100))
    : 0;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              dispatch(fetchStudentDashboard());
              dispatch(fetchRooms({ status: 'Available' }));
              dispatch(fetchSwapRequests());
            }}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
          Room & Roommates
        </Text>

        {/* Room Details Card */}
        <Animated.View entering={FadeInDown.duration(300)}>
          <Card>
        {room ? (
          <>
            <View style={styles.roomHeader}>
              <View style={styles.roomBadge}>
                <Ionicons name="bed" size={24} color={colors.primaryLight} />
                <View style={{ marginLeft: 12 }}>
                  <Text style={styles.roomNumberText}>Room {room.roomNumber}</Text>
                  <Text style={styles.blockText}>
                    {room.hostelBlock} • Floor {room.floor}
                  </Text>
                </View>
              </View>
              <StatusBadge label={room.status} />
            </View>

            <View style={styles.divider} />

            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Room Type</Text>
                <Text style={styles.infoValue}>{room.roomType}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Capacity</Text>
                <Text style={styles.infoValue}>{room.capacity} Students</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Occupied</Text>
                <Text style={styles.infoValue}>
                  {room.occupants?.length || 0} Students
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Available Beds</Text>
                <Text style={styles.infoValue}>
                  {Math.max(0, room.capacity - (room.occupants?.length || 0))}
                </Text>
              </View>
            </View>

            {/* Occupancy Bar */}
            <View style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Occupancy</Text>
                <Text style={styles.progressPercent}>{occupancyPercent}%</Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[styles.progressFill, { width: `${occupancyPercent}%` }]}
                />
              </View>
            </View>
          </>
        ) : (
          <View style={styles.emptyBox}>
            <Ionicons name="home-outline" size={40} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No Room Allocated Yet</Text>
            <Text style={styles.emptySub}>
              Load sample data from the Home tab or contact the hostel warden.
            </Text>
          </View>
        )}
          </Card>
        </Animated.View>

        {/* Roommate Details Section */}
      <SectionHeader title={`Roommate Details (${roommates.length})`} />
      {roommates.length > 0 ? (
        roommates.map((mate) => (
          <Card key={mate._id} style={styles.mateCard}>
            <View style={styles.mateHeader}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>
                  {mate.name ? mate.name.charAt(0).toUpperCase() : 'R'}
                </Text>
              </View>
              <View style={styles.mateInfo}>
                <Text style={styles.mateName}>{mate.name}</Text>
                <Text style={styles.mateRoll}>
                  Roll No: {mate.rollNumber || 'N/A'}
                </Text>
              </View>
            </View>
            <View style={styles.mateContactRow}>
              <View style={styles.contactItem}>
                <Ionicons name="call-outline" size={14} color={colors.textSecondary} />
                <Text style={styles.contactText}>{mate.phone || 'Not provided'}</Text>
              </View>
              <View style={styles.contactItem}>
                <Ionicons name="mail-outline" size={14} color={colors.textSecondary} />
                <Text style={styles.contactText}>{mate.email}</Text>
              </View>
            </View>
          </Card>
        ))
      ) : (
        <Card>
          <Text style={styles.emptySub}>
            {room
              ? 'You currently have no roommates assigned to this room.'
              : 'Roommate details will appear once a room is allocated.'}
          </Text>
        </Card>
      )}

      {/* Room Change / Swap Requests */}
      <SectionHeader title="Room Change Requests" />
      <CustomButton
        title="Request Room Change"
        variant="outline"
        iconName="swap-horizontal-outline"
        onPress={() => setIsSwapModalOpen(true)}
        style={{ marginBottom: 10 }}
      />

      {swapRequests.length > 0 ? (
        swapRequests.map((reqItem) => (
          <Card key={reqItem._id} style={{ marginVertical: 5 }}>
            <View style={styles.roomHeader}>
              <Text style={styles.mateName}>
                {reqItem.requestedRoom
                  ? `Requested: Room ${reqItem.requestedRoom.roomNumber}`
                  : `Preferred: ${reqItem.preferredRoomType}`}
              </Text>
              <StatusBadge label={reqItem.status} />
            </View>
            <Text style={styles.emptySubLeft}>{reqItem.reason}</Text>
            {reqItem.adminRemarks ? (
              <Text style={styles.adminRemarksText}>
                Warden: {reqItem.adminRemarks}
              </Text>
            ) : null}
          </Card>
        ))
      ) : (
        <Card>
          <Text style={styles.emptySub}>
            No room change requests submitted yet.
          </Text>
        </Card>
      )}

      {/* ROOM SWAP REQUEST MODAL */}
      <Modal
        visible={isSwapModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsSwapModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Room Change</Text>
              <Pressable onPress={() => setIsSwapModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {availableRooms.length > 0 ? (
                <>
                  <Text style={styles.modalLabel}>
                    Select Available Room (Optional)
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, marginBottom: 14 }}
                  >
                    {availableRooms.map((r) => {
                      const active = selectedRoomId === r._id;
                      return (
                        <Pressable
                          key={r._id}
                          style={[
                            styles.roomChip,
                            active && styles.roomChipActive,
                          ]}
                          onPress={() =>
                            setSelectedRoomId(active ? '' : r._id)
                          }
                        >
                          <Text
                            style={[
                              styles.roomChipText,
                              active && styles.roomChipTextActive,
                            ]}
                          >
                            {r.roomNumber} ({r.roomType})
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </>
              ) : null}

              <Text style={styles.modalLabel}>Preferred Room Type</Text>
              <View style={styles.typeChipsWrap}>
                {ROOM_TYPES.map((t) => {
                  const active = preferredRoomType === t;
                  return (
                    <Pressable
                      key={t}
                      style={[
                        styles.roomChip,
                        active && styles.roomChipActive,
                      ]}
                      onPress={() => setPreferredRoomType(t)}
                    >
                      <Text
                        style={[
                          styles.roomChipText,
                          active && styles.roomChipTextActive,
                        ]}
                      >
                        {t}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <CustomInput
                label="Reason for Room Change"
                placeholder="e.g. Need quieter study environment or ground floor"
                value={reason}
                onChangeText={setReason}
                multiline
              />

              <CustomButton
                title="Submit Request"
                onPress={handleSubmitSwap}
                loading={isSubmitting}
                style={{ marginTop: 8 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    marginBottom: 12,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roomNumberText: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  blockText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 14,
  },
  infoItem: {
    width: '50%',
  },
  infoLabel: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  progressSection: {
    marginTop: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  progressPercent: {
    fontSize: typography.fontSizes.xs,
    color: colors.primaryLight,
    fontWeight: typography.fontWeights.bold,
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primaryLight,
    borderRadius: 4,
  },
  mateCard: {
    marginVertical: 6,
  },
  mateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarInitials: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.primaryLight,
  },
  mateInfo: {
    flex: 1,
  },
  mateName: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  mateRoll: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  mateContactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  contactText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: 10,
  },
  emptySub: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  emptySubLeft: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    marginTop: 6,
  },
  adminRemarksText: {
    fontSize: 11,
    color: colors.primaryLight,
    marginTop: 6,
    fontWeight: typography.fontWeights.semibold,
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
    maxHeight: '85%',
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
  modalLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  typeChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  roomChip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: colors.border,
  },
  roomChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  roomChipText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  roomChipTextActive: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
  },
});

export default RoomDetailsScreen;
