import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@components/Icon';
import { colors, courseGradients, fontFamily, radii } from '@constants/theme';
import type { CourseKind } from '@models/course';

type CourseCoverProps = {
  kind?: CourseKind;
  emblem?: string;
  size?: number;
  big?: boolean;
  tag?: string;
  style?: ViewStyle;
};

const KIND_EMBLEM: Record<CourseKind, string> = {
  math: 'calculator',
  sci: 'flask-conical',
  lit: 'book-open',
  soc: 'landmark',
  code: 'code-2',
  biz: 'briefcase',
};

const CourseCover = ({ kind = 'math', emblem, size = 64, big = false, tag, style }: CourseCoverProps): JSX.Element => {
  const colorsPair = courseGradients[kind];
  const iconName = emblem || KIND_EMBLEM[kind];
  const iconSize = big ? 56 : Math.round(size * 0.42);
  return (
    <LinearGradient
      colors={colorsPair as unknown as readonly [string, string, ...string[]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.cover,
        big ? styles.big : { width: size, height: size },
        style,
      ]}
    >
      <Icon name={iconName} size={iconSize} color="rgba(188,233,85,0.55)" strokeWidth={1.4} />
      {tag ? (
        <View style={styles.tagPill}>
          <Text style={styles.tagText}>{tag}</Text>
        </View>
      ) : null}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  cover: {
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  big: {
    width: '100%',
    height: 110,
    borderRadius: 0,
  },
  tagPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  tagText: {
    fontFamily: fontFamily.body,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
    color: colors.primary,
  },
});

export default CourseCover;
