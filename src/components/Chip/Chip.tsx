import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';

type ChipProps = {
  label: string;
  icon?: string;
  active?: boolean;
  onPress?: () => void;
};

const Chip = ({ label, icon, active, onPress }: ChipProps): JSX.Element => (
  <Pressable
    onPress={onPress}
    style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
  >
    {icon ? (
      <Icon name={icon} size={14} color={active ? colors.white : colors.bodyGreen} />
    ) : null}
    <Text style={[styles.text, { color: active ? colors.white : colors.bodyGreen }]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: radii.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
  },
  chipInactive: {
    backgroundColor: colors.surface,
    borderColor: colors.stroke,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  text: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
  },
});

export default Chip;
