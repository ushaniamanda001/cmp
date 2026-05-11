import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors, fontFamily } from '@constants/theme';

type AvatarProps = {
  name?: string;
  size?: number;
  src?: string;
  accent?: string;
  textColor?: string;
};

const Avatar = ({ name = 'U', size = 36, src, accent = colors.accent, textColor = colors.primary }: AvatarProps): JSX.Element => {
  const initials = name
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const fontSize = Math.round(size * 0.4);

  if (src) {
    return <Image source={{ uri: src }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  }

  const dark = accent === colors.primary;
  return (
    <View style={[styles.base, { width: size, height: size, borderRadius: size / 2, backgroundColor: accent }]}>
      <Text style={[styles.text, { fontSize, color: dark ? colors.accent : textColor }]}>{initials}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fontFamily.heading,
    fontWeight: '700',
  },
});

export default Avatar;
