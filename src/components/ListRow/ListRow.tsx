import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';

type ListRowProps = {
  icon: string;
  title: string;
  sub?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  isLast?: boolean;
};

const ListRow = ({ icon, title, sub, right, onPress, danger, isLast }: ListRowProps): JSX.Element => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [styles.row, !isLast && styles.divider, pressed && styles.pressed]}
  >
    <View style={[styles.iconWrap, danger && styles.iconDanger]}>
      <Icon name={icon} size={16} color={danger ? colors.error : colors.primary} />
    </View>
    <View style={styles.text}>
      <Text style={[styles.title, danger && { color: colors.error }]}>{title}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
    {right ?? <Icon name="chevron-right" size={18} color={colors.muted} />}
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke2,
  },
  pressed: {
    backgroundColor: colors.lightGray,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDanger: {
    backgroundColor: colors.errorBg,
  },
  text: {
    flex: 1,
  },
  title: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  sub: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
});

export default ListRow;
