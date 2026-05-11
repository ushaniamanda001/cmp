import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import Icon from '@components/Icon';
import { colors, radii } from '@constants/theme';

type IconButtonProps = {
  name: string;
  onPress?: () => void;
  size?: number;
  color?: string;
  background?: string;
  label?: string;
  style?: ViewStyle;
};

const IconButton = ({
  name,
  onPress,
  size = 20,
  color = colors.primary,
  background = 'transparent',
  label,
  style,
}: IconButtonProps): JSX.Element => (
  <Pressable
    onPress={onPress}
    accessibilityLabel={label}
    accessibilityRole="button"
    style={({ pressed }) => [styles.base, { backgroundColor: background }, pressed && styles.pressed, style]}
  >
    <Icon name={name} size={size} color={color} />
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});

export default IconButton;
