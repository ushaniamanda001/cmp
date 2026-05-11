import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, radii } from '@constants/theme';

type ProgressBarProps = {
  value: number;
  dark?: boolean;
  height?: number;
  style?: ViewStyle;
};

const ProgressBar = ({ value, dark, height = 6, style }: ProgressBarProps): JSX.Element => {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View
      style={[
        styles.track,
        { height, backgroundColor: dark ? 'rgba(255,255,255,0.15)' : colors.stroke2 },
        style,
      ]}
    >
      <View style={[styles.fill, { width: `${pct}%`, height }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: colors.accent,
    borderRadius: radii.full,
  },
});

export default ProgressBar;
