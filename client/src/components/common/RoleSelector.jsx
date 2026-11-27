import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, useThemeColors } from '../../constants/colors';
import AnimatedPressable from './AnimatedPressable';

const ROLES = [
  {
    key: 'student',
    label: 'Student',
    icon: 'school-outline',
    activeIcon: 'school',
    badgeColor: colors.roleStudent,
    description: 'Room & Mess Portal',
  },
  {
    key: 'admin',
    label: 'Admin',
    icon: 'shield-outline',
    activeIcon: 'shield-checkmark',
    badgeColor: colors.roleAdmin,
    description: 'Hostel Management',
  },
  {
    key: 'maintenance',
    label: 'Staff',
    fullName: 'Maintenance Staff',
    icon: 'construct-outline',
    activeIcon: 'construct',
    badgeColor: colors.roleMaintenance,
    description: 'Repairs & Services',
  },
];

const RoleSelector = ({ selectedRole, onSelectRole, style }) => {
  const theme = useThemeColors();
  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.selectorLabel, { color: theme.textSecondary }]}>
        Select Your Role
      </Text>
      <View style={styles.rolesRow}>
        {ROLES.map((role) => {
          const isSelected = selectedRole === role.key;
          return (
            <AnimatedPressable
              key={role.key}
              containerStyle={{ flex: 1 }}
              style={[
                styles.roleCard,
                {
                  backgroundColor: isSelected ? theme.surface : theme.surfaceAlt,
                  borderColor: isSelected ? role.badgeColor : theme.border,
                },
              ]}
              onPress={() => onSelectRole(role.key)}
              accessibilityRole="button"
              accessibilityLabel={`Select ${role.label} role`}
            >
              <View
                style={[
                  styles.iconCircle,
                  {
                    backgroundColor: isSelected
                      ? role.badgeColor
                      : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name={isSelected ? role.activeIcon : role.icon}
                  size={20}
                  color={isSelected ? '#FFFFFF' : theme.textSecondary}
                />
              </View>
              <Text
                style={[
                  styles.roleTitle,
                  { color: theme.textSecondary },
                  isSelected && {
                    color: role.badgeColor,
                    fontWeight: typography.fontWeights.bold,
                  },
                ]}
              >
                {role.label}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    width: '100%',
  },
  selectorLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  rolesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  roleCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: colors.border,
    minHeight: 82,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  roleTitle: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.medium,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default RoleSelector;
