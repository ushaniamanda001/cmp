import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, fontFamily } from '@constants/theme';

type StreakRingProps = {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  dark?: boolean;
};

const StreakRing = ({
  value,
  max = 7,
  size = 56,
  strokeWidth = 5,
  label = 'DAYS',
  dark,
}: StreakRingProps): JSX.Element => {
  const radius = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const dash = circ * pct;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={dark ? 'rgba(255,255,255,0.12)' : colors.lightGray}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.accent}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${dash} ${circ}`}
        />
      </Svg>
      <View style={styles.label}>
        <Text style={[styles.value, { color: dark ? colors.white : colors.primary }]}>{value}</Text>
        <Text style={[styles.unit, { color: dark ? 'rgba(255,255,255,0.55)' : colors.bodyGreen }]}>{label}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
  svg: {
    transform: [{ rotate: '-90deg' }],
  },
  label: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontFamily: fontFamily.heading,
    fontWeight: '700',
    fontSize: 18,
    lineHeight: 18,
  },
  unit: {
    fontFamily: fontFamily.body,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 0.4,
    marginTop: 2,
  },
});

export default StreakRing;
