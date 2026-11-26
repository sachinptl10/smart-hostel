import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from '../store/slices/authSlice';
import { colors } from '../theme/colors';

// Navigators & Screens
import AuthNavigator from './AuthNavigator';
import StudentDashboardPlaceholder from '../modules/student/StudentDashboardPlaceholder';
import AdminDashboardPlaceholder from '../modules/admin/AdminDashboardPlaceholder';
import MaintenanceDashboardPlaceholder from '../modules/maintenance/MaintenanceDashboardPlaceholder';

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
      <View style={styles.splashContainer}>
        <ActivityIndicator size="large" color={colors.primaryLight} />
        <Text style={styles.splashText}>Starting Smart Hostel...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : role === 'admin' ? (
          <Stack.Screen name="AdminRoot" component={AdminDashboardPlaceholder} />
        ) : role === 'maintenance' ? (
          <Stack.Screen
            name="MaintenanceRoot"
            component={MaintenanceDashboardPlaceholder}
          />
        ) : (
          <Stack.Screen
            name="StudentRoot"
            component={StudentDashboardPlaceholder}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashText: {
    marginTop: 14,
    color: colors.textSecondary,
    fontSize: 14,
  },
});

export default AppNavigator;
