import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

import StudentOverviewScreen from '../modules/student/screens/StudentOverviewScreen';
import RoomDetailsScreen from '../modules/student/screens/RoomDetailsScreen';
import MessNoticesScreen from '../modules/student/screens/MessNoticesScreen';
import ExpensesComplaintsScreen from '../modules/student/screens/ExpensesComplaintsScreen';
import StudentProfileScreen from '../modules/student/screens/StudentProfileScreen';
import AssetManagementScreen from '../modules/assets/screens/AssetManagementScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: { active: 'home', inactive: 'home-outline' },
  Room: { active: 'bed', inactive: 'bed-outline' },
  Assets: { active: 'cube', inactive: 'cube-outline' },
  'Mess & News': { active: 'restaurant', inactive: 'restaurant-outline' },
  'Dues & Help': { active: 'wallet', inactive: 'wallet-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

const StudentNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primaryLight,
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
      <Tab.Screen name="Home" component={StudentOverviewScreen} />
      <Tab.Screen name="Room" component={RoomDetailsScreen} />
      <Tab.Screen name="Assets" component={AssetManagementScreen} />
      <Tab.Screen name="Mess & News" component={MessNoticesScreen} />
      <Tab.Screen name="Dues & Help" component={ExpensesComplaintsScreen} />
      <Tab.Screen name="Profile" component={StudentProfileScreen} />
    </Tab.Navigator>
  );
};

export default StudentNavigator;
