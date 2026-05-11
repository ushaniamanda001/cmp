import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  Button,
  Icon,
  IconButton,
  ProgressBar,
  TabStrip,
} from '@components/index';
import CourseCover from '@components/CourseCover';
import { colors, fontFamily, radii } from '@constants/theme';
import type { AppStackScreenProps } from '@navigation/types';
import type { Course, Lesson } from '@types/course';
import SyllabusList from './SyllabusList';
import ReviewList from './ReviewList';

const TABS = [
  { id: 'about', label: 'About' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'reviews', label: 'Reviews' },
];

const CourseDetailScreen = ({ navigation, route }: AppStackScreenProps<'CourseDetail'>): JSX.Element => {
  const { course } = route.params;
  const [tab, setTab] = useState('about');
  const enrolled = course.progress > 0 || course.id === 'math-found' || course.id === 'sci-ess';

  const onLesson = (_lesson?: Lesson) => navigation.navigate('LessonPlayer', { course });

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        {/* Hero */}
        <View style={styles.heroWrap}>
          <CourseCover kind={course.kind} emblem={course.emblem} style={styles.heroCover} />

          <SafeAreaView edges={['top']} style={styles.heroBarSafe}>
            <View style={styles.heroBar}>
              <IconButton
                name="arrow-left"
                color={colors.white}
                background="rgba(0,0,0,0.35)"
                onPress={() => navigation.goBack()}
              />
              <View style={styles.heroBarRight}>
                <IconButton name="bookmark" color={colors.white} background="rgba(0,0,0,0.35)" />
                <IconButton name="share-2" color={colors.white} background="rgba(0,0,0,0.35)" />
              </View>
            </View>
          </SafeAreaView>

          <View style={styles.tagPill}>
            <Text style={styles.tagText}>{course.tag}</Text>
          </View>

          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name="star" size={14} color={colors.accent} fill={colors.accent} />
                <Text style={styles.statNum}>{course.rating}</Text>
              </View>
              <Text style={styles.statLbl}>Rating</Text>
            </View>
            <View style={styles.statSep} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{course.lessons.split(' ')[0]}</Text>
              <Text style={styles.statLbl}>Lessons</Text>
            </View>
            <View style={styles.statSep} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{course.time}</Text>
              <Text style={styles.statLbl}>Total</Text>
            </View>
          </View>
        </View>

        <View style={styles.contentTop}>
          <Text style={styles.title}>{course.title}</Text>
          <Text style={styles.short}>{course.short}</Text>

          <View style={styles.instructorCard}>
            <Avatar name={course.instructor} size={36} accent={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.instructorLbl}>Instructor</Text>
              <Text style={styles.instructorName}>{course.instructor}</Text>
            </View>
            <Icon name="message-square" size={16} color={colors.bodyGreen} />
          </View>
        </View>

        <TabStrip items={TABS} active={tab} onChange={setTab} />

        <View style={{ padding: 16 }}>
          {tab === 'about' && <AboutTab course={course} />}
          {tab === 'syllabus' && <SyllabusList course={course} onLesson={onLesson} />}
          {tab === 'reviews' && <ReviewList rating={course.rating} students={course.students} />}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.ctaWrap}>
        <View style={styles.cta}>
          {enrolled ? (
            <>
              <View style={{ flex: 1 }}>
                <Text style={styles.ctaLbl}>Enrolled · {course.progress}% complete</Text>
                <ProgressBar value={course.progress} style={{ marginTop: 4 }} />
              </View>
              <Button variant="primary" icon="play" onPress={() => onLesson()}>
                {course.progress > 0 ? 'Continue' : 'Start'}
              </Button>
            </>
          ) : (
            <>
              <View style={{ flex: 1 }}>
                <Text style={styles.ctaLbl}>Free with EduPath</Text>
                <Text style={styles.ctaTitle}>Enrol · awaiting approval</Text>
              </View>
              <Button variant="primary" iconAfter="arrow-right" onPress={() => Alert.alert('Enrolment requested')}>
                Enrol
              </Button>
            </>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

const AboutTab = ({ course }: { course: Course }): JSX.Element => {
  const learnings = [
    'Solve linear and quadratic equations confidently',
    'Read and interpret graphs and charts',
    'Apply formulas to real-world word problems',
    'Build vocabulary for math test directions',
  ];
  const materials = [
    { ico: 'play-circle', label: `${course.lessons} on-demand video` },
    { ico: 'file-text', label: 'Practice worksheets · 8 PDFs' },
    { ico: 'clipboard-check', label: 'End-of-section quizzes' },
    { ico: 'award', label: 'Certificate of completion' },
  ];

  return (
    <View>
      <Text style={styles.description}>{course.description}</Text>

      <Text style={styles.h4}>What you'll learn</Text>
      <View style={{ gap: 8 }}>
        {learnings.map((t) => (
          <View key={t} style={styles.checkRow}>
            <View style={styles.checkBubble}>
              <Icon name="check" size={12} strokeWidth={3} color={colors.primary} />
            </View>
            <Text style={styles.checkText}>{t}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.h4}>Course materials</Text>
      <View style={{ gap: 8 }}>
        {materials.map((m) => (
          <View key={m.label} style={styles.materialRow}>
            <Icon name={m.ico} size={18} color={colors.bodyGreen} />
            <Text style={styles.materialText}>{m.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  heroWrap: {
    position: 'relative',
  },
  heroCover: {
    height: 260,
    width: '100%',
    borderRadius: 0,
  },
  heroBarSafe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  heroBar: {
    paddingHorizontal: 8,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBarRight: {
    flexDirection: 'row',
    gap: 4,
  },
  tagPill: {
    position: 'absolute',
    top: 22,
    left: '50%',
    transform: [{ translateX: -30 }],
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.sm,
  },
  tagText: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  statsCard: {
    position: 'absolute',
    bottom: -28,
    left: 16,
    right: 16,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: colors.stroke,
    shadowColor: '#152A24',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  statItem: {
    alignItems: 'center',
  },
  statNum: {
    fontFamily: fontFamily.heading,
    fontWeight: '700',
    fontSize: 16,
    color: colors.primary,
  },
  statLbl: {
    fontFamily: fontFamily.body,
    fontSize: 10,
    color: colors.muted,
    marginTop: 2,
  },
  statSep: {
    width: 1,
    height: 28,
    backgroundColor: colors.stroke,
  },
  contentTop: {
    paddingHorizontal: 16,
    paddingTop: 44,
  },
  title: {
    fontFamily: fontFamily.heading,
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  short: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
    marginTop: 4,
  },
  instructorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    padding: 12,
    backgroundColor: colors.lightGray,
    borderRadius: 12,
  },
  instructorLbl: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500',
  },
  instructorName: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  description: {
    fontFamily: fontFamily.body,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.bodyGreen,
  },
  h4: {
    fontFamily: fontFamily.heading,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 22,
    marginBottom: 10,
  },
  checkRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  checkBubble: {
    width: 22,
    height: 22,
    borderRadius: radii.full,
    backgroundColor: 'rgba(188,233,85,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkText: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 13.5,
    color: colors.bodyGreen,
    lineHeight: 19,
  },
  materialRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: 12,
  },
  materialText: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '500',
    color: colors.primary,
  },
  ctaWrap: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.stroke,
  },
  cta: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ctaLbl: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500',
  },
  ctaTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
});

export default CourseDetailScreen;
