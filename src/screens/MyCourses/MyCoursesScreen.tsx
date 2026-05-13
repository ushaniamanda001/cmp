import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppBar,
  Button,
  CourseCover,
  HeroDark,
  Icon,
  IconButton,
  ProgressBar,
  StreakRing,
  TabStrip,
} from '@components/index';
import { COURSES } from '@data/index';
import { colors, fontFamily, radii } from '@constants/theme';
import type { AppTabScreenProps } from '@navigation/types';
import type { Course } from '@models/course';

const TABS = [
  { id: 'inprog', label: 'In progress' },
  { id: 'notstarted', label: 'Not started' },
  { id: 'completed', label: 'Completed' },
];

const MyCoursesScreen = ({ navigation }: AppTabScreenProps<'MyCourses'>): JSX.Element => {
  const [tab, setTab] = useState('inprog');
  const inprog = COURSES.filter((c) => c.progress > 0 && c.progress < 100);
  const notstarted = COURSES.filter((c) => c.progress === 0).slice(0, 2);
  const completed: Course[] = [];

  const onCourse = (c: Course) => navigation.navigate('CourseDetail', { course: c });

  let list: Course[] = [];
  let empty: { ico: string; h: string; p: string; cta?: { label: string; to: 'Catalog' } } | null = null;
  if (tab === 'inprog') {
    list = inprog;
    if (!list.length) empty = { ico: 'play-circle', h: 'No active courses', p: 'Start a course from your library to see it here.' };
  } else if (tab === 'notstarted') {
    list = notstarted;
    if (!list.length) empty = { ico: 'compass', h: 'Nothing waiting', p: 'All your enrolled courses are in progress.', cta: { label: 'Browse catalog', to: 'Catalog' } };
  } else {
    list = completed;
    if (!list.length) empty = { ico: 'award', h: 'No certificates yet', p: 'Complete a course to earn your first certificate.' };
  }

  const tabsWithCounts = [
    { id: 'inprog', label: `In progress · ${inprog.length}` },
    { id: 'notstarted', label: `Not started · ${notstarted.length}` },
    { id: 'completed', label: `Completed · ${completed.length}` },
  ];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="My Learning" right={<IconButton name="filter" />} />

      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
          <HeroDark padding={14}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <StreakRing value={5} max={7} dark size={50} strokeWidth={5} />
              <View style={{ flex: 1 }}>
                <Text style={styles.weekLbl}>This week</Text>
                <Text style={styles.weekTitle}>
                  <Text style={{ color: colors.accent }}>3 lessons</Text> finished · 5h watched
                </Text>
                <Text style={styles.weekSub}>2 more to keep a 7-day streak.</Text>
              </View>
            </View>
          </HeroDark>
        </View>

        <TabStrip items={tabsWithCounts} active={tab} onChange={setTab} />

        <View style={styles.body}>
          {empty ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Icon name={empty.ico} size={28} color={colors.bodyGreen} />
              </View>
              <Text style={styles.emptyTitle}>{empty.h}</Text>
              <Text style={styles.emptyBody}>{empty.p}</Text>
              {empty.cta ? (
                <Button
                  variant="primary"
                  size="sm"
                  style={{ marginTop: 14 }}
                  onPress={() => navigation.navigate(empty!.cta!.to)}
                >
                  {empty.cta.label}
                </Button>
              ) : null}
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {list.map((c) => (
                <Pressable key={c.id} style={styles.card} onPress={() => onCourse(c)}>
                  <View style={styles.cardRow}>
                    <CourseCover kind={c.kind} size={72} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTag}>{c.tag.toUpperCase()}</Text>
                      <Text style={styles.cardTitle}>{c.title}</Text>
                      {c.progress > 0 ? (
                        <>
                          <Text style={styles.cardMeta}>
                            Lesson {Math.round((c.progress / 100) * 12)} of 12 · {c.time} left
                          </Text>
                          <View style={styles.progressRow}>
                            <View style={{ flex: 1 }}>
                              <ProgressBar value={c.progress} />
                            </View>
                            <Text style={styles.percent}>{c.progress}%</Text>
                          </View>
                        </>
                      ) : (
                        <>
                          <Text style={styles.cardMeta}>
                            {c.lessons} · {c.time}
                          </Text>
                          <Button
                            size="sm"
                            variant="primary"
                            iconAfter="arrow-right"
                            style={{ marginTop: 8 }}
                            onPress={() => onCourse(c)}
                          >
                            Start
                          </Button>
                        </>
                      )}
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  weekLbl: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
  },
  weekTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
    marginTop: 2,
  },
  weekSub: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  empty: {
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 17,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 6,
  },
  emptyBody: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  cardTag: {
    fontFamily: fontFamily.body,
    fontSize: 10.5,
    color: colors.muted,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  cardTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 2,
    marginBottom: 6,
  },
  cardMeta: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  percent: {
    fontFamily: fontFamily.mono,
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
});

export default MyCoursesScreen;
