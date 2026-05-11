import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Path, G } from 'react-native-svg';
import { colors, fontFamily } from '@constants/theme';

type LogoMarkProps = {
  size?: number;
  dark?: boolean;
};

export const LogoMark = ({ size = 32, dark = true }: LogoMarkProps): JSX.Element => {
  const radius = size > 28 ? 12 : 10;
  return (
    <Svg viewBox="0 0 48 48" width={size} height={size}>
      <Rect width={48} height={48} rx={radius} fill={dark ? colors.primary : colors.white} />
      <G transform="translate(8,12)" fill={colors.accent}>
        <Path d="M16 0 L32 6 L16 12 L0 6 Z" />
        <Path d="M6 9 L6 16 C6 19 10 21 16 21 C22 21 26 19 26 16 L26 9 L16 13 Z" />
      </G>
    </Svg>
  );
};

type LogoLockupProps = {
  height?: number;
  reversed?: boolean;
};

export const LogoLockup = ({ height = 22, reversed = false }: LogoLockupProps): JSX.Element => (
  <View style={[styles.row, { height }]}>
    <LogoMark size={height + 6} dark />
    <Text
      style={[
        styles.wordmark,
        { fontSize: height * 0.85, color: reversed ? colors.white : colors.primary },
      ]}
    >
      EduPath
    </Text>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wordmark: {
    fontFamily: fontFamily.heading,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
});
