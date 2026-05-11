import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, radii } from '@constants/theme';

type HeroDarkProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
};

const HeroDark = ({ children, style, padding = 18 }: HeroDarkProps): JSX.Element => (
  <View style={[styles.hero, { padding }, style]}>
    <View style={styles.glow} pointerEvents="none" />
    <View style={styles.content}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(188,233,85,0.06)',
    right: -60,
    bottom: -60,
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});

export default HeroDark;
