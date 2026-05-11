import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { colors, fontFamily, radii } from '@constants/theme';

type EyebrowProps = {
  children: React.ReactNode;
  dark?: boolean;
};

const Eyebrow = ({ children, dark }: EyebrowProps): JSX.Element => (
  <View style={[styles.pill, dark ? styles.pillDark : styles.pillLight]}>
    <Text style={[styles.text, { color: dark ? colors.white : colors.primary }]}>{children}</Text>
  </View>
);

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radii.full,
  },
  pillLight: {
    backgroundColor: colors.lightGray,
  },
  pillDark: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  text: {
    fontFamily: fontFamily.body,
    fontWeight: '600',
    fontSize: 11,
    letterSpacing: 0.22,
  },
});

export default Eyebrow;
