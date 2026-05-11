import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import { colors, fontFamily } from '@constants/theme';

type SectionHeaderProps = {
  title: string;
  action?: string;
  onAction?: () => void;
};

const SectionHeader = ({ title, action, onAction }: SectionHeaderProps): JSX.Element => (
  <View style={styles.row}>
    <Text style={styles.title}>{title}</Text>
    {action ? (
      <Pressable onPress={onAction} style={styles.action}>
        <Text style={styles.actionText}>{action}</Text>
        <Icon name="arrow-right" size={13} color={colors.bodyGreen} />
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fontFamily.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
  actionText: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.bodyGreen,
  },
});

export default SectionHeader;
