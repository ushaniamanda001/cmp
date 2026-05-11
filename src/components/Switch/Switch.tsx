import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { colors, radii } from '@constants/theme';

type SwitchProps = {
  value: boolean;
  onChange: (next: boolean) => void;
};

const Switch = ({ value, onChange }: SwitchProps): JSX.Element => (
  <Pressable
    onPress={() => onChange(!value)}
    style={[styles.track, value ? styles.trackOn : styles.trackOff]}
    accessibilityRole="switch"
    accessibilityState={{ checked: value }}
  >
    <View style={[styles.knob, { transform: [{ translateX: value ? 18 : 0 }], backgroundColor: value ? colors.primary : colors.surface }]} />
  </Pressable>
);

const styles = StyleSheet.create({
  track: {
    width: 42,
    height: 24,
    borderRadius: radii.full,
    padding: 2,
    justifyContent: 'center',
  },
  trackOn: {
    backgroundColor: colors.accent,
  },
  trackOff: {
    backgroundColor: colors.stroke,
  },
  knob: {
    width: 20,
    height: 20,
    borderRadius: radii.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
});

export default Switch;
