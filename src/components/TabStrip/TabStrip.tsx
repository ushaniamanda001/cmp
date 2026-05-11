import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fontFamily } from '@constants/theme';

export type TabStripItem = {
  id: string;
  label: string;
};

type TabStripProps = {
  items: TabStripItem[];
  active: string;
  onChange: (id: string) => void;
};

const TabStrip = ({ items, active, onChange }: TabStripProps): JSX.Element => (
  <View style={styles.row}>
    {items.map((t) => {
      const isActive = active === t.id;
      return (
        <Pressable key={t.id} onPress={() => onChange(t.id)} style={styles.tab}>
          <Text style={[styles.label, { color: isActive ? colors.primary : colors.muted }]}>{t.label}</Text>
          {isActive && <View style={styles.indicator} />}
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke,
  },
  tab: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    position: 'relative',
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
  },
  indicator: {
    position: 'absolute',
    bottom: -1,
    left: 8,
    right: 8,
    height: 2,
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
});

export default TabStrip;
