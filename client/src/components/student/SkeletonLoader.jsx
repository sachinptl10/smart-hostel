import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII } from '../../constants/spacing';

const SkeletonBlock = ({ height, width = '100%', borderRadius = RADII.md, style }) => {
  const theme = useThemeColors();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.95, { duration: 750 }), -1, true);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          height,
          width,
          borderRadius,
          backgroundColor: theme.skeleton,
        },
        animatedStyle,
        style,
      ]}
    />
  );
};

const SkeletonLoader = () => {
  return (
    <View style={styles.container}>
      {/* Header skeleton */}
      <SkeletonBlock height={156} borderRadius={RADII.lg} style={styles.mbMd} />

      {/* Quick Actions skeleton */}
      <View style={styles.row}>
        <SkeletonBlock height={90} style={styles.flexItem} />
        <SkeletonBlock height={90} style={styles.flexItem} />
        <SkeletonBlock height={90} style={styles.flexItem} />
        <SkeletonBlock height={90} style={styles.flexItem} />
      </View>

      {/* Stat Cards skeleton */}
      <View style={styles.row}>
        <SkeletonBlock height={112} style={styles.flexItem} />
        <SkeletonBlock height={112} style={styles.flexItem} />
        <SkeletonBlock height={112} style={styles.flexItem} />
      </View>

      {/* Mess Menu skeleton */}
      <SkeletonBlock height={150} style={styles.mbMd} />

      {/* Notice & Complaint skeleton */}
      <SkeletonBlock height={96} style={styles.mbSm} />
      <SkeletonBlock height={80} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  flexItem: {
    flex: 1,
  },
  mbMd: {
    marginBottom: SPACING.md,
  },
  mbSm: {
    marginBottom: SPACING.sm,
  },
});

export default SkeletonLoader;
