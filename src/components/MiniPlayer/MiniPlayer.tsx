import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import CourseCover from '@components/CourseCover';
import { colors, fontFamily, radii, shadows } from '@constants/theme';

type MiniPlayerProps = {
  onPress?: () => void;
  onPlay?: () => void;
};

const MiniPlayer = ({ onPress, onPlay }: MiniPlayerProps): JSX.Element => (
  <Pressable onPress={onPress} style={styles.player}>
    <CourseCover kind="math" size={44} style={styles.thumb} />
    <View style={styles.info}>
      <Text style={styles.tag}>CONTINUE · LESSON 8</Text>
      <Text style={styles.title} numberOfLines={1}>
        Algebra: Linear Equations
      </Text>
      <View style={styles.progress}>
        <View style={styles.progressFill} />
      </View>
    </View>
    <Pressable
      onPress={(e) => {
        e.stopPropagation?.();
        onPlay?.();
      }}
      style={styles.playBtn}
    >
      <Icon name="play" size={16} color={colors.primary} />
    </Pressable>
  </Pressable>
);

const styles = StyleSheet.create({
  player: {
    position: 'absolute',
    bottom: 80,
    left: 8,
    right: 8,
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 6,
    ...shadows.mini,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  tag: {
    fontFamily: fontFamily.body,
    fontSize: 10,
    color: colors.accent,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  title: {
    fontFamily: fontFamily.heading,
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.white,
    lineHeight: 17,
  },
  progress: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: radii.full,
    marginTop: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: 3,
    width: '65%',
    backgroundColor: colors.accent,
    borderRadius: radii.full,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default MiniPlayer;
