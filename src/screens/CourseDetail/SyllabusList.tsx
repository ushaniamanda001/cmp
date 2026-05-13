import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';
import type { Course, Semester, Subject } from '@models/course';

// PR 3.1 — the visual shape stays the same (Semester header + flat subject list
// underneath). PR 3.4 rebuilds this as a 3-level expandable tree once the new
// inner `Lesson` items are exposed by the API.

type Props = {
  course: Course;
  onSubject: (subject: Subject) => void;
};

const FALLBACK: Semester[] = [
  {
    id: 's1',
    title: 'Section 1 · Intro',
    subjects: Array.from({ length: 4 }, (_, i) => ({
      id: `sj${i}`,
      title: `Lesson ${i + 1}`,
      time: `${10 + i * 4} min`,
      status: i < 1 ? 'done' : i === 1 ? 'active' : 'todo',
    })),
  },
];

const SyllabusList = ({ course, onSubject }: Props): JSX.Element => {
  const semesters = course.semesters ?? FALLBACK;
  return (
    <View style={{ gap: 16 }}>
      {semesters.map((sem) => (
        <View key={sem.id}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>{sem.title}</Text>
            <Text style={styles.sectionCount}>{sem.subjects.length} lessons</Text>
          </View>
          <View style={styles.card}>
            {sem.subjects.map((sj, i) => {
              const isLast = i === sem.subjects.length - 1;
              const status = sj.status;
              const iconBg =
                status === 'done' ? 'rgba(61,181,95,0.16)' : status === 'active' ? colors.accent : colors.lightGray;
              const iconColor =
                status === 'done' ? colors.successDeep : status === 'active' ? colors.primary : colors.bodyGreen;
              return (
                <Pressable
                  key={sj.id}
                  onPress={() => onSubject(sj)}
                  style={[styles.row, !isLast && styles.divider]}
                >
                  <View style={[styles.lessonIcon, { backgroundColor: iconBg }]}>
                    <Icon name={status === 'done' ? 'check' : 'play'} size={14} strokeWidth={status === 'done' ? 3 : 2} color={iconColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lessonTitle}>{sj.title}</Text>
                    <View style={styles.lessonMeta}>
                      <Icon name="clock" size={11} color={colors.muted} />
                      <Text style={styles.lessonMetaText}>{sj.time ?? '—'}</Text>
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
