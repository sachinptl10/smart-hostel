import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
} from 'react-native-reanimated';

const HEX_POSITIONS = [
  // Center hex
  { x: 0, y: 0, delay: 0 },
  // 6 surrounding honeycomb cells (60deg apart)
  { x: 0, y: -1, delay: 90 },
  { x: 0.866, y: -0.5, delay: 180 },
  { x: 0.866, y: 0.5, delay: 270 },
  { x: 0, y: 1, delay: 360 },
  { x: -0.866, y: 0.5, delay: 450 },
  { x: -0.866, y: -0.5, delay: 540 },
];

const HexCell = ({ x, y, delay, cellSize, color }) => {
  const scale = useSharedValue(0.35);
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 420 }),
          withTiming(0.35, { duration: 420 })
        ),
        -1,
        false
      )
    );
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 420 }),
          withTiming(0.35, { duration: 420 })
        ),
        -1,
        false
      )
    );
  }, [delay, scale, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  // Hexagon built from 3 overlapping rotated rectangles (0deg, 60deg, -60deg)
  const rectW = cellSize;
  const rectH = cellSize * 0.5774; // 1 / sqrt(3)
  const spacing = cellSize * 1.15;

  return (
    <Animated.View
      style={[
        styles.cellWrap,
        {
          width: rectW,
          height: rectW,
          left: x * spacing,
          top: y * spacing,
        },
        animStyle,
      ]}
    >
      <View
        style={[
          styles.hexBar,
          { width: rectW, height: rectH, backgroundColor: color },
        ]}
      />
      <View
        style={[
          styles.hexBar,
          {
            width: rectW,
            height: rectH,
            backgroundColor: color,
            transform: [{ rotate: '60deg' }],
          },
        ]}
      />
      <View
        style={[
          styles.hexBar,
          {
            width: rectW,
            height: rectH,
            backgroundColor: color,
            transform: [{ rotate: '-60deg' }],
          },
        ]}
      />
    </Animated.View>
  );
};

const HoneycombLoader = ({ size = 18, color = '#2563EB', style }) => {
  const containerSize = size * 3.6;
  const centerOffset = (containerSize - size) / 2;

  return (
    <View
      style={[
        styles.container,
        { width: containerSize, height: containerSize },
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
    >
      <View style={{ transform: [{ translateX: centerOffset }, { translateY: centerOffset }] }}>
        {HEX_POSITIONS.map((pos, idx) => (
          <HexCell
            key={idx}
            x={pos.x}
            y={pos.y}
            delay={pos.delay}
            cellSize={size}
            color={color}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  cellWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hexBar: {
    position: 'absolute',
    borderRadius: 2,
  },
});

export default HoneycombLoader;
