import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import HoneycombLoader from '../components/common/HoneycombLoader';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from '../store/slices/authSlice';
import { colors } from '../constants/colors';

// Navigators & Screens
import AuthNavigator from './AuthNavigator';
import StudentNavigator from './StudentNavigator';
import AdminNavigator from './AdminNavigator';
import MaintenanceNavigator from './MaintenanceNavigator';
import AttendanceScreen from '../screens/AttendanceScreen';
import WeeklyMenuScreen from '../screens/WeeklyMenuScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, isCheckingAuth, role } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  // Loading state while checking stored token
  if (isCheckingAuth) {
    return (
      <LinearGradient
        colors={['#0F172A', '#1E3A8A', '#2563EB']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.splashContainer}
      >
        <View style={styles.splashLogo}>
          <Ionicons name="business" size={38} color="#FFFFFF" />
        </View>
        <Text style={styles.splashBrand}>Smart Hostel</Text>
        <HoneycombLoader size={16} color="#FFFFFF" style={{ marginTop: 20 }} />
        <Text style={styles.splashText}>Preparing your hostel portal...</Text>
      </LinearGradient>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : role === 'admin' ? (
          <Stack.Screen name="AdminRoot" component={AdminNavigator} />
        ) : role === 'maintenance' ? (
          <Stack.Screen
            name="MaintenanceRoot"
            component={MaintenanceNavigator}
          />
        ) : (
          <>
            <Stack.Screen
              name="StudentRoot"
              component={StudentNavigator}
            />
            <Stack.Screen
              name="StudentAttendance"
              component={AttendanceScreen}
            />
            <Stack.Screen
              name="WeeklyMenu"
              component={WeeklyMenuScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashLogo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  splashBrand: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  splashText: {
    marginTop: 10,
    color: '#DBEAFE',
    fontSize: 13,
    fontWeight: '500',
  },
});

export default AppNavigator;
