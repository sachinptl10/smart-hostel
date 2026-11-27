import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

import ComplaintManagementScreen from '../modules/complaints/screens/ComplaintManagementScreen';
import AssetManagementScreen from '../modules/assets/screens/AssetManagementScreen';
import NoticeBoardScreen from '../modules/notices/screens/NoticeBoardScreen';
import MaintenanceDashboardPlaceholder from '../modules/maintenance/MaintenanceDashboardPlaceholder';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  'Work Orders': { active: 'construct', inactive: 'construct-outline' },
  Assets: { active: 'cube', inactive: 'cube-outline' },
  Notices: { active: 'notifications', inactive: 'notifications-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

const MaintenanceNavigator = () => {
  const { unreadCount } = useSelector((state) => state.notices);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.roleMaintenance,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          const iconSet = TAB_ICONS[route.name] || {
            active: 'ellipse',
            inactive: 'ellipse-outline',
          };
          return (
            <Ionicons
              name={focused ? iconSet.active : iconSet.inactive}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Work Orders" component={ComplaintManagementScreen} />
      <Tab.Screen name="Assets" component={AssetManagementScreen} />
      <Tab.Screen
        name="Notices"
        component={NoticeBoardScreen}
        options={{
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={MaintenanceDashboardPlaceholder}
      />
    </Tab.Navigator>
  );
};

export default MaintenanceNavigator;
