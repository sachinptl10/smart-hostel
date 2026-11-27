import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE, SHADOWS } from '../../constants/spacing';

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const getInitials = (name = 'Student') => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
};

const Header = ({
  student,
  roomNumber,
  hostelBlock,
  unreadCount = 0,
  onPressBell,
  onPressSettings,
  onPressAvatar,
}) => {
  const theme = useThemeColors();
  const firstName = (student?.name || 'Sachin').split(' ')[0];
  const greeting = getTimeGreeting();
  const initials = getInitials(student?.name || 'Sachin Patel');

  return (
    <LinearGradient
      colors={[theme.headerGradientStart, theme.headerGradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, SHADOWS.medium]}
    >
      {/* Top Row: Brand badge + Bell + Settings + Avatar */}
      <View style={styles.topRow}>
        <View style={styles.brandPill}>
          <Ionicons name="business-outline" size={14} color="#DBEAFE" />
          <Text style={styles.brandText}>Smart Hostel</Text>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onPressBell}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={`Notifications, ${unreadCount} unread`}
          >
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
            {unreadCount > 0 ? <View style={styles.unreadDot} /> : null}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconButton}
            onPress={onPressSettings}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Open profile settings"
          >
            <Ionicons name="settings-outline" size={21} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.avatarButton}
            onPress={onPressAvatar}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={`Profile for ${student?.name || 'Student'}`}
          >
            <Text style={styles.avatarText}>{initials}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Greeting & Student Meta */}
      <View style={styles.greetingBlock}>
        <Text style={styles.greetingText}>
          {greeting}, {firstName}
        </Text>
        <Text style={styles.rollText}>
          Roll No: {student?.rollNumber || 'CS2026-042'}
        </Text>
      </View>

      {/* Room & Block Chips */}
      <View style={styles.chipsRow}>
        <View style={styles.infoChip}>
          <Ionicons name="bed-outline" size={15} color="#FFFFFF" />
          <Text style={styles.infoChipText}>
            Room {roomNumber || student?.roomNumber || 'Unassigned'}
          </Text>
        </View>

        <View style={styles.infoChip}>
          <Ionicons name="location-outline" size={15} color="#FFFFFF" />
          <Text style={styles.infoChipText}>
            {hostelBlock || student?.hostelBlock || 'Block A'}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    gap: 6,
  },
  brandText: {
    color: '#EFF6FF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: '#1E3A8A',
  },
  avatarButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.xxs,
  },
  avatarText: {
    color: '#1E3A8A',
    fontSize: 15,
    fontWeight: '700',
  },
  greetingBlock: {
    marginBottom: SPACING.sm,
  },
  greetingText: {
    ...TYPE_SCALE.headline,
    color: '#FFFFFF',
  },
  rollText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#DBEAFE',
    marginTop: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    gap: 6,
  },
  infoChipText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default Header;
