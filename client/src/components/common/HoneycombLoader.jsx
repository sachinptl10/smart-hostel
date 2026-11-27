import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

const HEX_POSITIONS = [
  { x: 0, y: 0, delay: 0 },
  { x: 0, y: -1, delay: 85 },
  { x: 0.866, y: -0.5, delay: 170 },
  { x: 0.866, y: 0.5, delay: 255 },
  { x: 0, y: 1, delay: 340 },
  { x: -0.866, y: 0.5, delay: 425 },
  { x: -0.866, y: -0.5, delay: 510 },
];

const HexCell = ({ x, y, delay, cellSize, color }) => {
  const scale = useSharedValue(0.3);
  const opacity = useSharedValue(0.28);

  useEffect(() => {
    const easing = Easing.inOut(Easing.ease);
    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 400, easing }),
          withTiming(0.3, { duration: 400, easing })
        ),
        -1,
        false
      )
    );
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 400, easing }),
          withTiming(0.28, { duration: 400, easing })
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

  const rectW = cellSize;
  const rectH = cellSize * 0.5774;
  const spacing = cellSize * 1.14;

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

const HoneycombLoader = ({ size = 18, color = '#2563EB', label, labelColor, style }) => {
  const containerSize = size * 3.6;
  const centerOffset = (containerSize - size) / 2;

  return (
    <View style={[styles.wrapper, style]}>
      <View
        style={[
          styles.container,
          { width: containerSize, height: containerSize },
        ]}
        accessibilityRole="progressbar"
        accessibilityLabel={label || 'Loading'}
      >
        <View
          style={{
            transform: [{ translateX: centerOffset }, { translateY: centerOffset }],
          }}
        >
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
      {label ? (
        <Text style={[styles.label, labelColor ? { color: labelColor } : null]}>
          {label}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  label: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
});

export default HoneycombLoader;
