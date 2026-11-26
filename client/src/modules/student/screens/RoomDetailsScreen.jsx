import React from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../../theme/colors';
import { fetchStudentDashboard } from '../../../store/slices/studentSlice';
import Card from '../../../components/common/Card';
import StatusBadge from '../../../components/common/StatusBadge';
import SectionHeader from '../../../components/common/SectionHeader';

const RoomDetailsScreen = () => {
  const dispatch = useDispatch();
  const { room, roommates, isLoading } = useSelector((state) => state.student);

  const occupancyPercent = room
    ? Math.min(100, Math.round(((room.occupants?.length || 0) / room.capacity) * 100))
    : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => dispatch(fetchStudentDashboard())}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>Room & Roommates</Text>

      {/* Room Details Card */}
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
    </ScrollView>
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
});

export default RoomDetailsScreen;
