import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import CourseCover from '@components/CourseCover';
import ProgressBar from '@components/ProgressBar';
import { colors, fontFamily, radii } from '@constants/theme';
import type { Course } from '@models/course';

type CourseCardProps = {
  course: Course;
  onPress?: (c: Course) => void;
  showProgress?: boolean;
};

const CourseCard = ({ course, onPress, showProgress = true }: CourseCardProps): JSX.Element => (
  <Pressable
    onPress={() => onPress?.(course)}
    style={({ pressed }) => [styles.card, pressed && styles.pressed]}
  >
    <CourseCover kind={course.kind} emblem={course.emblem} big tag={course.tag} />
    <View style={styles.body}>
      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Icon name="clock" size={11} color={colors.muted} />
          <Text style={styles.metaText}>{course.time}</Text>
        </View>
        <View style={styles.metaItem}>
          <Icon name="layers" size={11} color={colors.muted} />
          <Text style={styles.metaText}>{course.lessons}</Text>
        </View>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {course.title}
      </Text>
      {showProgress && course.progress > 0 ? (
        <View style={styles.progressRow}>
          <View style={{ flex: 1 }}>
            <ProgressBar value={course.progress} />
          </View>
          <Text style={styles.percent}>{course.progress}%</Text>
        </View>
      ) : null}
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  body: {
    padding: 14,
    gap: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500',
  },
  title: {
    fontFamily: fontFamily.heading,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 19,
    color: colors.primary,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  percent: {
    fontFamily: fontFamily.mono,
    fontSize: 11,
    fontWeight: '600',
    color: colors.bodyGreen,
  },
});

export default CourseCard;
