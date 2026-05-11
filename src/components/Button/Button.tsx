import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle, View } from 'react-native';
import Icon from '@components/Icon';
import { colors, radii, fontFamily } from '@constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'dark';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  icon?: string;
  iconAfter?: string;
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  block,
  icon,
  iconAfter,
  onPress,
  disabled,
  style,
  textStyle,
}: ButtonProps): JSX.Element => {
  const padV = size === 'sm' ? 8 : size === 'lg' ? 14 : 12;
  const padH = size === 'sm' ? 14 : size === 'lg' ? 22 : 20;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 15 : 14;
  const iconSize = size === 'sm' ? 14 : 16;

  const variantStyles = VARIANT[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { paddingVertical: padV, paddingHorizontal: padH },
        variantStyles.container,
        block && styles.block,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon && <Icon name={icon} size={iconSize} color={variantStyles.text.color} />}
      {typeof children === 'string' ? (
        <Text style={[styles.label, { fontSize, color: variantStyles.text.color }, textStyle]}>{children}</Text>
      ) : (
        <View style={styles.row}>{children}</View>
      )}
      {iconAfter && <Icon name={iconAfter} size={iconSize} color={variantStyles.text.color} />}
    </Pressable>
  );
};

type VariantStyle = { container: ViewStyle; text: { color: string } };

const VARIANT: Record<ButtonVariant, VariantStyle> = {
  primary: {
    container: { backgroundColor: colors.accent },
    text: { color: colors.primary },
  },
  secondary: {
    container: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.stroke },
    text: { color: colors.primary },
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    text: { color: colors.primary },
  },
  dark: {
    container: { backgroundColor: colors.primary },
    text: { color: colors.white },
  },
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'flex-start',
  },
  block: {
    alignSelf: 'stretch',
    width: '100%',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontFamily: fontFamily.body,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});

export default Button;
