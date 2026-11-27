import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../constants/colors';
import {
  fetchRooms,
  fetchStudentsForAllocation,
  createRoomThunk,
  allocateRoomThunk,
  deallocateRoomThunk,
  seedRoomsThunk,
  fetchSwapRequests,
  reviewSwapRequestThunk,
} from '../store/slices/roomSlice';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import CustomInput from '../components/common/CustomInput';
import CustomButton from '../components/common/CustomButton';

const STATUS_FILTERS = ['All', 'Available', 'Full', 'Maintenance'];
const ROOM_TYPES = ['Single', 'Double', 'Triple', 'AC Double'];

const RoomManagementScreen = () => {
  const dispatch = useDispatch();
  const { rooms, swapRequests, summary, students, isLoading, isSubmitting } =
    useSelector((state) => state.rooms);

  const [activeSection, setActiveSection] = useState('rooms'); // 'rooms' | 'swaps'
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [approveSwapTarget, setApproveSwapTarget] = useState(null);

  // Add Room Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [roomNumber, setRoomNumber] = useState('');
  const [hostelBlock, setHostelBlock] = useState('Block A');
  const [floor, setFloor] = useState('1');
  const [capacity, setCapacity] = useState('2');
  const [roomType, setRoomType] = useState('Double');

  // Allocate Room Modal state
  const [allocateTargetRoom, setAllocateTargetRoom] = useState(null);

  useEffect(() => {
    dispatch(fetchRooms());
    dispatch(fetchStudentsForAllocation());
    dispatch(fetchSwapRequests());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchRooms());
    dispatch(fetchStudentsForAllocation());
    dispatch(fetchSwapRequests());
  };

  const pendingSwapsCount = swapRequests.filter(
    (s) => s.status === 'Pending'
  ).length;

  const availableRooms = rooms.filter(
    (r) => r.status === 'Available' && (r.occupants?.length || 0) < r.capacity
  );

  const handleReviewSwap = async (id, status, targetRoomId = null) => {
    try {
      await dispatch(
        reviewSwapRequestThunk({
          id,
          status,
          targetRoomId,
          adminRemarks:
            status === 'Approved'
              ? 'Room change approved and updated'
              : 'Request declined due to room availability',
        })
      ).unwrap();
      setApproveSwapTarget(null);
      Alert.alert('Success', `Room swap request ${status.toLowerCase()}.`);
    } catch (err) {
      Alert.alert('Error', err || 'Could not process room swap request');
    }
  };

  const filteredRooms = rooms.filter((r) => {
    const matchesStatus =
      statusFilter === 'All' ? true : r.status === statusFilter;
    const matchesSearch = searchQuery.trim()
      ? r.roomNumber.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        r.hostelBlock.toLowerCase().includes(searchQuery.trim().toLowerCase())
      : true;
    return matchesStatus && matchesSearch;
  });

  const handleAddRoom = async () => {
    if (!roomNumber.trim()) {
      Alert.alert('Validation Error', 'Room Number is required');
      return;
    }
    try {
      await dispatch(
        createRoomThunk({
          roomNumber: roomNumber.trim(),
          hostelBlock: hostelBlock.trim() || 'Block A',
          floor: Number(floor) || 1,
          capacity: Number(capacity) || 2,
          roomType,
        })
      ).unwrap();
      setIsAddModalOpen(false);
      setRoomNumber('');
      setCapacity('2');
      Alert.alert('Success', 'Room added successfully');
    } catch (err) {
      Alert.alert('Error', err || 'Could not add room');
    }
  };

  const handleAllocateStudent = async (studentId) => {
    if (!allocateTargetRoom) return;
    try {
      await dispatch(
        allocateRoomThunk({
          roomId: allocateTargetRoom._id,
          studentId,
        })
      ).unwrap();
      setAllocateTargetRoom(null);
      Alert.alert('Success', 'Student allocated to room');
    } catch (err) {
      Alert.alert('Allocation Failed', err || 'Could not allocate student');
    }
  };

  const handleDeallocateStudent = (roomId, studentId, studentName) => {
    Alert.alert(
      'Remove Occupant',
      `Remove ${studentName} from this room?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(
                deallocateRoomThunk({ roomId, studentId })
              ).unwrap();
            } catch (err) {
              Alert.alert('Error', err || 'Could not remove student');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.screenTitle}>Room Management</Text>
            <Text style={styles.screenSub}>
              Capacity, Occupancy & Allocations
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setIsAddModalOpen(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add Room</Text>
          </TouchableOpacity>
        </View>

        {/* Summary KPI Strip */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>{summary.totalRooms}</Text>
            <Text style={styles.kpiLab}>Total Rooms</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.success }]}>
              {summary.availableRooms}
            </Text>
            <Text style={styles.kpiLab}>Available</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.primaryLight }]}>
              {summary.totalOccupied}/{summary.totalCapacity}
            </Text>
            <Text style={styles.kpiLab}>Occupancy</Text>
          </View>
        </View>

        {/* Section Toggle: All Rooms vs Swap Requests */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              activeSection === 'rooms' && styles.segmentBtnActive,
            ]}
            onPress={() => setActiveSection('rooms')}
          >
            <Text
              style={[
                styles.segmentText,
                activeSection === 'rooms' && styles.segmentTextActive,
              ]}
            >
              All Rooms ({rooms.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentBtn,
              activeSection === 'swaps' && styles.segmentBtnActive,
            ]}
            onPress={() => setActiveSection('swaps')}
          >
            <Text
              style={[
                styles.segmentText,
                activeSection === 'swaps' && styles.segmentTextActive,
              ]}
            >
              Swap Requests ({pendingSwapsCount})
            </Text>
          </TouchableOpacity>
        </View>

        {activeSection === 'swaps' ? (
          <View>
            {swapRequests.length > 0 ? (
              swapRequests.map((swap) => (
                <Card key={swap._id} style={styles.roomCard}>
                  <View style={styles.roomTopRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.roomNumber}>
                        {swap.student?.name || 'Student'}
                      </Text>
                      <Text style={styles.roomMeta}>
                        Current: Room {swap.currentRoomNumber || 'N/A'} ➔{' '}
                        {swap.requestedRoom
                          ? `Requested Room ${swap.requestedRoom.roomNumber}`
                          : `Preferred ${swap.preferredRoomType}`}
                      </Text>
                    </View>
                    <StatusBadge label={swap.status} />
                  </View>

                  <Text style={styles.swapReason}>{swap.reason}</Text>

                  {swap.status === 'Pending' ? (
                    <View style={styles.swapActionsRow}>
                      <TouchableOpacity
                        style={styles.approveSwapBtn}
                        onPress={() => {
                          if (swap.requestedRoom?._id) {
                            handleReviewSwap(
                              swap._id,
                              'Approved',
                              swap.requestedRoom._id
                            );
                          } else {
                            setApproveSwapTarget(swap);
                          }
                        }}
                      >
                        <Text style={styles.approveSwapText}>
                          Approve & Move
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.rejectSwapBtn}
                        onPress={() => handleReviewSwap(swap._id, 'Rejected')}
                      >
                        <Text style={styles.rejectSwapText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </Card>
              ))
            ) : (
              <Card>
                <Text style={styles.emptyModalText}>
                  No room swap requests found.
                </Text>
              </Card>
            )}
          </View>
        ) : (
          <>
            {/* Search Input */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search room number or block..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setStatusFilter(st)}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Demo Seed Button if empty */}
        {rooms.length === 0 && !isLoading ? (
          <Card style={styles.seedCard}>
            <Text style={styles.seedTitle}>No Rooms Configured Yet</Text>
            <Text style={styles.seedSub}>
              Add a room manually above or load sample hostel rooms and students for quick testing.
            </Text>
            <CustomButton
              title="Load Sample Rooms"
              iconName="cloud-download-outline"
              onPress={() => dispatch(seedRoomsThunk())}
              loading={isLoading}
            />
          </Card>
        ) : null}

        {/* Room Cards */}
        {filteredRooms.map((room) => {
          const occCount = room.occupants ? room.occupants.length : 0;
          const freeBeds = Math.max(0, room.capacity - occCount);
          const pct = Math.min(100, Math.round((occCount / room.capacity) * 100));
          const canAllocate =
            room.status !== 'Maintenance' && occCount < room.capacity;

          return (
            <Card key={room._id} style={styles.roomCard}>
              <View style={styles.roomTopRow}>
                <View>
                  <Text style={styles.roomNumber}>Room {room.roomNumber}</Text>
                  <Text style={styles.roomMeta}>
                    {room.hostelBlock} • Floor {room.floor} • {room.roomType}
                  </Text>
                </View>
                <StatusBadge label={room.status} />
              </View>

              {/* Capacity & Occupancy Bar */}
              <View style={styles.occSection}>
                <View style={styles.occLabels}>
                  <Text style={styles.occText}>
                    Occupancy: {occCount} / {room.capacity}
                  </Text>
                  <Text style={styles.freeText}>
                    {freeBeds} {freeBeds === 1 ? 'bed' : 'beds'} free
                  </Text>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${pct}%`,
                        backgroundColor:
                          pct >= 100 ? colors.roleAdmin : colors.primaryLight,
                      },
                    ]}
                  />
                </View>
              </View>

              {/* Occupants List */}
              {occCount > 0 ? (
                <View style={styles.occupantsList}>
                  <Text style={styles.occHeader}>Current Occupants:</Text>
                  {room.occupants.map((occ) => (
                    <View key={occ._id} style={styles.occRow}>
                      <View style={styles.occInfo}>
                        <Ionicons
                          name="person-circle-outline"
                          size={18}
                          color={colors.primaryLight}
                        />
                        <Text style={styles.occName}>{occ.name}</Text>
                        <Text style={styles.occRoll}>
                          ({occ.rollNumber || 'No Roll'})
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() =>
                          handleDeallocateStudent(room._id, occ._id, occ.name)
                        }
                      >
                        <Ionicons
                          name="close-circle-outline"
                          size={20}
                          color={colors.danger}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ) : null}

              {/* Allocate Action */}
              {canAllocate ? (
                <CustomButton
                  title="Allocate Student"
                  variant="outline"
                  iconName="person-add-outline"
                  onPress={() => setAllocateTargetRoom(room)}
                  style={styles.allocateBtn}
                />
              ) : null}
            </Card>
          );
        })}
          </>
        )}
      </ScrollView>

      {/* APPROVE SWAP TARGET ROOM MODAL */}
      <Modal
        visible={!!approveSwapTarget}
        animationType="slide"
        transparent
        onRequestClose={() => setApproveSwapTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Select New Room</Text>
                <Text style={styles.modalSub}>
                  Move {approveSwapTarget?.student?.name} to an available room
                </Text>
              </View>
              <TouchableOpacity onPress={() => setApproveSwapTarget(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 340 }}>
              {availableRooms.length > 0 ? (
                availableRooms.map((r) => (
                  <TouchableOpacity
                    key={r._id}
                    style={styles.studentRow}
                    disabled={isSubmitting}
                    onPress={() =>
                      handleReviewSwap(approveSwapTarget._id, 'Approved', r._id)
                    }
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.studentName}>
                        Room {r.roomNumber} ({r.roomType})
                      </Text>
                      <Text style={styles.studentMeta}>
                        {r.hostelBlock} • {r.occupants?.length || 0}/{r.capacity} occupied
                      </Text>
                    </View>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={24}
                      color={colors.success}
                    />
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.emptyModalText}>
                  No available rooms right now.
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ADD ROOM MODAL */}
      <Modal
        visible={isAddModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsAddModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Room</Text>
              <TouchableOpacity onPress={() => setIsAddModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <CustomInput
                label="Room Number"
                placeholder="e.g. 305-A"
                value={roomNumber}
                onChangeText={setRoomNumber}
                iconName="bed-outline"
              />

              <View style={styles.twoCol}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <CustomInput
                    label="Hostel Block"
                    placeholder="Block A"
                    value={hostelBlock}
                    onChangeText={setHostelBlock}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomInput
                    label="Floor"
                    placeholder="1"
                    value={floor}
                    onChangeText={setFloor}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <CustomInput
                label="Room Capacity (Beds)"
                placeholder="2"
                value={capacity}
                onChangeText={setCapacity}
                keyboardType="numeric"
                iconName="people-outline"
              />

              <Text style={styles.typeLabel}>Room Type</Text>
              <View style={styles.typeChips}>
                {ROOM_TYPES.map((type) => {
                  const active = roomType === type;
                  return (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeChip,
                        active && styles.typeChipActive,
                      ]}
                      onPress={() => setRoomType(type)}
                    >
                      <Text
                        style={[
                          styles.typeChipText,
                          active && styles.typeChipTextActive,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <CustomButton
                title="Create Room"
                onPress={handleAddRoom}
                loading={isSubmitting}
                style={{ marginTop: 14 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ALLOCATE STUDENT MODAL */}
      <Modal
        visible={!!allocateTargetRoom}
        animationType="slide"
        transparent
        onRequestClose={() => setAllocateTargetRoom(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  Allocate to Room {allocateTargetRoom?.roomNumber}
                </Text>
                <Text style={styles.modalSub}>
                  Tap a student to assign them to this room
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAllocateTargetRoom(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 360 }}>
              {students.length > 0 ? (
                students.map((st) => {
                  const isAssignedHere =
                    st.roomNumber === allocateTargetRoom?.roomNumber;
                  return (
                    <TouchableOpacity
                      key={st._id}
                      disabled={isAssignedHere || isSubmitting}
                      style={[
                        styles.studentRow,
                        isAssignedHere && { opacity: 0.5 },
                      ]}
                      onPress={() => handleAllocateStudent(st._id)}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.studentName}>{st.name}</Text>
                        <Text style={styles.studentMeta}>
                          Roll: {st.rollNumber || 'N/A'} •{' '}
                          {st.roomNumber
                            ? `Current: Room ${st.roomNumber}`
                            : 'Unallocated'}
                        </Text>
                      </View>
                      <Ionicons
                        name={
                          isAssignedHere
                            ? 'checkmark-circle'
                            : 'add-circle-outline'
                        }
                        size={24}
                        color={
                          isAssignedHere ? colors.success : colors.primaryLight
                        }
                      />
                    </TouchableOpacity>
                  );
                })
              ) : (
                <Text style={styles.emptyModalText}>
                  No student accounts found.
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  screenTitle: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  screenSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 4,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
    fontSize: typography.fontSizes.sm,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  kpiVal: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  kpiLab: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 10,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  seedCard: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  seedTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
    marginBottom: 4,
  },
  seedSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  roomCard: {
    marginVertical: 6,
  },
  roomTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  roomNumber: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  roomMeta: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  occSection: {
    marginTop: 12,
  },
  occLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  occText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
  },
  freeText: {
    fontSize: typography.fontSizes.xs,
    color: colors.success,
    fontWeight: typography.fontWeights.semibold,
  },
  progressTrack: {
    height: 7,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  occupantsList: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  occHeader: {
    fontSize: 11,
    fontWeight: typography.fontWeights.bold,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  occRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  occInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  occName: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
  },
  occRoll: {
    fontSize: 11,
    color: colors.textMuted,
  },
  allocateBtn: {
    marginTop: 12,
    height: 40,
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
  twoCol: {
    flexDirection: 'row',
  },
  typeLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  typeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  typeChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  typeChipText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  typeChipTextActive: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  studentName: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
  },
  studentMeta: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyModalText: {
    textAlign: 'center',
    color: colors.textMuted,
    paddingVertical: 20,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: colors.primaryLight,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  swapReason: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 8,
    lineHeight: 19,
  },
  swapActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  approveSwapBtn: {
    flex: 1,
    backgroundColor: colors.success,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  approveSwapText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
  rejectSwapBtn: {
    flex: 1,
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectSwapText: {
    color: colors.danger,
    fontWeight: '600',
    fontSize: 12,
  },
});

export default RoomManagementScreen;
