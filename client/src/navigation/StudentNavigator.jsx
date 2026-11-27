import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../theme/colors';

import StudentOverviewScreen from '../modules/student/screens/StudentOverviewScreen';
import RoomDetailsScreen from '../modules/student/screens/RoomDetailsScreen';
import AssetManagementScreen from '../modules/assets/screens/AssetManagementScreen';
import MessNoticesScreen from '../modules/student/screens/MessNoticesScreen';
import ExpensesComplaintsScreen from '../modules/student/screens/ExpensesComplaintsScreen';
import StudentProfileScreen from '../modules/student/screens/StudentProfileScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: { active: 'home', inactive: 'home-outline' },
  Room: { active: 'bed', inactive: 'bed-outline' },
  Assets: { active: 'cube', inactive: 'cube-outline' },
  Mess: { active: 'restaurant', inactive: 'restaurant-outline' },
  Dues: { active: 'wallet', inactive: 'wallet-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

const StudentNavigator = () => {
  const theme = useThemeColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarAllowFontScaling: false,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: 56 + bottomPadding,
          paddingBottom: bottomPadding,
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
      <Tab.Screen
        name="Home"
        component={StudentOverviewScreen}
        options={{ tabBarAccessibilityLabel: 'Home Tab' }}
      />
      <Tab.Screen
        name="Room"
        component={RoomDetailsScreen}
        options={{ tabBarAccessibilityLabel: 'Room Tab' }}
      />
      <Tab.Screen
        name="Assets"
        component={AssetManagementScreen}
        options={{ tabBarAccessibilityLabel: 'Assets Tab' }}
      />
      <Tab.Screen
        name="Mess"
        component={MessNoticesScreen}
        options={{ tabBarAccessibilityLabel: 'Mess Tab' }}
      />
      <Tab.Screen
        name="Dues"
        component={ExpensesComplaintsScreen}
        options={{ tabBarAccessibilityLabel: 'Dues Tab' }}
      />
      <Tab.Screen
        name="Profile"
        component={StudentProfileScreen}
        options={{ tabBarAccessibilityLabel: 'Profile Tab' }}
      />
    </Tab.Navigator>
  );
};

export default StudentNavigator;
