import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';

type AppBarProps = {
  title?: string;
  back?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
  dark?: boolean;
  transparent?: boolean;
};

const AppBar = ({ title, back, onBack, right, dark, transparent }: AppBarProps): JSX.Element => {
  const bg = transparent ? 'transparent' : dark ? colors.primary : colors.pageBg;
  const fg = dark ? colors.white : colors.primary;
  return (
    <View style={[styles.bar, { backgroundColor: bg }]}>
      {back && (
        <Pressable
          onPress={onBack}
          accessibilityLabel="Back"
          accessibilityRole="button"
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <Icon name="arrow-left" size={20} color={fg} />
        </Pressable>
      )}
      {title ? <Text style={[styles.title, { color: fg }]}>{title}</Text> : <View style={{ flex: 1 }} />}
      <View style={styles.rightSlot}>{right}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontFamily: fontFamily.heading,
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    letterSpacing: -0.18,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.65,
  },
  rightSlot: {
    flexDirection: 'row',
    gap: 4,
  },
});

export default AppBar;
