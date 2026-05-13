import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';
import type { Course, Lesson, SyllabusSection } from '@models/course';

type Props = {
  course: Course;
  onLesson: (lesson: Lesson) => void;
};

const FALLBACK: SyllabusSection[] = [
  {
    id: 's1',
    title: 'Section 1 · Intro',
    lessons: Array.from({ length: 4 }, (_, i) => ({
      id: `l${i}`,
      title: `Lesson ${i + 1}`,
      time: `${10 + i * 4} min`,
      status: i < 1 ? 'done' : i === 1 ? 'active' : 'todo',
    })),
  },
];

const SyllabusList = ({ course, onLesson }: Props): JSX.Element => {
  const sections = course.syllabus ?? FALLBACK;
  return (
    <View style={{ gap: 16 }}>
      {sections.map((sec) => (
        <View key={sec.id}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>{sec.title}</Text>
            <Text style={styles.sectionCount}>{sec.lessons.length} lessons</Text>
          </View>
          <View style={styles.card}>
            {sec.lessons.map((l, i) => {
              const isLast = i === sec.lessons.length - 1;
              const status = l.status;
              const iconBg =
                status === 'done' ? 'rgba(61,181,95,0.16)' : status === 'active' ? colors.accent : colors.lightGray;
              const iconColor =
                status === 'done' ? colors.successDeep : status === 'active' ? colors.primary : colors.bodyGreen;
              return (
                <Pressable
                  key={l.id}
                  onPress={() => onLesson(l)}
                  style={[styles.row, !isLast && styles.divider]}
                >
                  <View style={[styles.lessonIcon, { backgroundColor: iconBg }]}>
                    <Icon name={status === 'done' ? 'check' : 'play'} size={14} strokeWidth={status === 'done' ? 3 : 2} color={iconColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lessonTitle}>{l.title}</Text>
                    <View style={styles.lessonMeta}>
                      <Icon name="clock" size={11} color={colors.muted} />
                      <Text style={styles.lessonMetaText}>{l.time}</Text>
                      {status === 'active' && <Text style={styles.activeBadge}>· In progress</Text>}
                    </View>
                  </View>
                  <Icon name="chevron-right" size={16} color={colors.muted} />
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
  sectionCount: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500',
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke2,
  },
  lessonIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonTitle: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  lessonMetaText: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.muted,
  },
  activeBadge: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
});

export default SyllabusList;
