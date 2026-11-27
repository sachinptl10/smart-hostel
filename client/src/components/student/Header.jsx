import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, SHADOWS } from '../../constants/spacing';

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const getInitials = (name = 'Student') => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'ST';
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase();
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
  const fullName = student?.name || 'Sachin Patel';
  const firstName = fullName.trim().split(/\s+/)[0];
  const greeting = getTimeGreeting();
  const initials = getInitials(fullName);

  return (
    <LinearGradient
      colors={[theme.headerGradientStart, theme.headerGradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, SHADOWS.medium]}
    >
      {/* Compact Top Row: Small Smart Hostel line + Bell, Settings, Avatar */}
      <View style={styles.topRow}>
        <Text style={styles.brandLine}>SMART HOSTEL</Text>

        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressedScale,
            ]}
            onPress={onPressBell}
            accessibilityRole="button"
            accessibilityLabel={`Notifications, ${unreadCount} unread`}
          >
            <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
            {unreadCount > 0 ? <View style={styles.unreadDot} /> : null}
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressedScale,
            ]}
            onPress={onPressSettings}
            accessibilityRole="button"
            accessibilityLabel="Open profile settings"
          >
            <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.avatarButton,
              pressed && styles.pressedScale,
            ]}
            onPress={onPressAvatar}
            accessibilityRole="button"
            accessibilityLabel={`Profile for ${fullName}`}
          >
            <Text style={styles.avatarText}>{initials}</Text>
          </Pressable>
        </View>
      </View>

      {/* Compact Greeting & Chips Row */}
      <Text style={styles.greetingText}>
        {greeting}, {firstName}
      </Text>
      <Text style={styles.rollText}>
        Roll No: {student?.rollNumber || 'CS2026-042'}
      </Text>

      <View style={styles.chipsRow}>
        <View style={styles.infoChip}>
          <Ionicons name="bed-outline" size={14} color="#FFFFFF" />
          <Text style={styles.infoChipText}>
            Room {roomNumber || student?.roomNumber || 'Unassigned'}
          </Text>
        </View>

        <View style={styles.infoChip}>
          <Ionicons name="location-outline" size={14} color="#FFFFFF" />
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
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xxs,
  },
  brandLine: {
    color: '#BFDBFE',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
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
    width: 8,
    height: 8,
    borderRadius: 4,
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
    marginLeft: 2,
  },
  avatarText: {
    color: '#1E3A8A',
    fontSize: 14,
    fontWeight: '700',
  },
  pressedScale: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  greetingText: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  rollText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#DBEAFE',
    marginTop: 1,
    marginBottom: SPACING.xs,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    gap: 5,
  },
  infoChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default Header;
