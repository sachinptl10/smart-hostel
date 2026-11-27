import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

import AdminDashboardPlaceholder from '../modules/admin/AdminDashboardPlaceholder';
import RoomManagementScreen from '../modules/rooms/screens/RoomManagementScreen';
import AssetManagementScreen from '../modules/assets/screens/AssetManagementScreen';
import ComplaintManagementScreen from '../modules/complaints/screens/ComplaintManagementScreen';
import MessManagementScreen from '../modules/mess/screens/MessManagementScreen';
import ExpenseManagementScreen from '../modules/expenses/screens/ExpenseManagementScreen';
import NoticeBoardScreen from '../modules/notices/screens/NoticeBoardScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Overview: { active: 'grid', inactive: 'grid-outline' },
  Rooms: { active: 'bed', inactive: 'bed-outline' },
  Assets: { active: 'cube', inactive: 'cube-outline' },
  Complaints: { active: 'alert-circle', inactive: 'alert-circle-outline' },
  Mess: { active: 'restaurant', inactive: 'restaurant-outline' },
  Expenses: { active: 'wallet', inactive: 'wallet-outline' },
  Notices: { active: 'notifications', inactive: 'notifications-outline' },
};

const AdminNavigator = () => {
  const { unreadCount } = useSelector((state) => state.notices);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.roleAdmin,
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
      <Tab.Screen name="Overview" component={AdminDashboardPlaceholder} />
      <Tab.Screen name="Rooms" component={RoomManagementScreen} />
      <Tab.Screen name="Assets" component={AssetManagementScreen} />
      <Tab.Screen name="Complaints" component={ComplaintManagementScreen} />
      <Tab.Screen name="Mess" component={MessManagementScreen} />
      <Tab.Screen name="Expenses" component={ExpenseManagementScreen} />
      <Tab.Screen
        name="Notices"
        component={NoticeBoardScreen}
        options={{
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
        }}
      />
    </Tab.Navigator>
  );
};

export default AdminNavigator;
