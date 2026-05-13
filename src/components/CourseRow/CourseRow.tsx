import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import CourseCover from '@components/CourseCover';
import ProgressBar from '@components/ProgressBar';
import { colors, fontFamily, radii } from '@constants/theme';
import type { Course } from '@models/course';

type CourseRowProps = {
  course: Course;
  onPress?: (c: Course) => void;
};

const CourseRow = ({ course, onPress }: CourseRowProps): JSX.Element => (
  <Pressable
    onPress={() => onPress?.(course)}
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
  >
    <CourseCover kind={course.kind} size={64} />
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
      <Text style={styles.title} numberOfLines={1}>
        {course.title}
      </Text>
      {course.progress > 0 ? (
        <View style={styles.progressRow}>
          <View style={{ flex: 1 }}>
            <ProgressBar value={course.progress} />
          </View>
          <Text style={styles.percent}>{course.progress}%</Text>
        </View>
      ) : null}
    </View>
    <Icon name="chevron-right" size={18} color={colors.muted} />
  </Pressable>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    padding: 12,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  meta: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginBottom: 4,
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
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  percent: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    fontWeight: '600',
    color: colors.bodyGreen,
  },
});

export default CourseRow;
