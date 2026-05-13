import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  Button,
  CourseCard,
  CourseRow,
  Icon,
  IconButton,
  LogoLockup,
  ProgressBar,
  SearchBar,
  SectionHeader,
  StreakRing,
} from '@components/index';
import CourseCover from '@components/CourseCover';
import { COURSES, USER } from '@data/index';
import { colors, fontFamily, radii } from '@constants/theme';
import type { AppTabScreenProps } from '@navigation/types';
import type { Course } from '@models/course';
import { listCourses } from '@services/admin';
import { parseYouTubeId } from '@utils/youtube';

const HomeScreen = ({ navigation }: AppTabScreenProps<'Home'>): JSX.Element => {
  const inProgress = COURSES.filter((c) => c.progress > 0);
  const recommended = COURSES.filter((c) => c.progress === 0).slice(0, 3);
  const adminCourses = listCourses({ status: 'published', page: 1, pageSize: 10 }).items.filter((c) => parseYouTubeId(c.youtubeUrl));

  const onCourse = (c: Course) => navigation.navigate('CourseDetail', { course: c });
  const onContinue = () => navigation.navigate('LessonPlayer', { course: COURSES[0] });
  const onSearch = () => navigation.navigate('Search');
  const onNotifs = () => navigation.navigate('Notifications');

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.primary }}>
        <View style={styles.hero}>
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.heroBar}>
            <LogoLockup height={20} reversed />
            <View style={{ flex: 1 }} />
            <IconButton name="refresh-cw" color={colors.white} />
            <View>
              <IconButton name="bell" color={colors.white} onPress={onNotifs} />
              <View style={styles.bellDot} />
            </View>
          </View>

          <View style={styles.greeting}>
            <Avatar name={USER.name} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.hi}>Hi {USER.name.split(' ')[0]} 👋</Text>
              <Text style={styles.heroTitle}>
                Let's keep <Text style={styles.accent}>going.</Text>
              </Text>
            </View>
            <StreakRing value={USER.stats.streak} max={7} size={56} strokeWidth={5} dark />
          </View>

          <SearchBar
            placeholder="Search courses, lessons, instructors…"
            editable={false}
            onPress={onSearch}
            dark
            trailingIcon="sliders-horizontal"
            style={{ marginTop: 16 }}
          />
        </View>
      </SafeAreaView>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollPad} showsVerticalScrollIndicator={false}>
        {/* Continue learning */}
        <View style={styles.continueWrap}>
          <View style={styles.continueCard}>
            <View style={styles.continueRow}>
              <CourseCover kind="math" emblem="calculator" size={72} style={{ borderRadius: 12 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.continueLabel}>CONTINUE · LESSON 8</Text>
                <Text style={styles.continueTitle}>Algebra: Linear Equations</Text>
                <Text style={styles.continueSub}>Mathematics Foundations · 26 min</Text>
              </View>
            </View>
            <View style={styles.continueProgress}>
              <View style={{ flex: 1 }}>
                <ProgressBar value={65} dark />
              </View>
              <Text style={styles.continuePct}>65%</Text>
              <Button variant="primary" size="sm" icon="play" onPress={onContinue}>
                Resume
              </Button>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsWrap}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{USER.stats.enrolled}</Text>
            <Text style={styles.statLbl}>Enrolled</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{USER.stats.completed}</Text>
            <Text style={styles.statLbl}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>
              {USER.stats.hours}
              <Text style={styles.statUnit}>h</Text>
            </Text>
            <Text style={styles.statLbl}>Watched</Text>
          </View>
        </View>

        {/* In progress */}
        <SectionHeader title="In progress" action="View all" onAction={() => navigation.navigate('MyCourses')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
          {inProgress.map((c) => (
            <View key={c.id} style={styles.hItem}>
              <CourseCard course={c} onPress={onCourse} />
            </View>
          ))}
        </ScrollView>

        {/* Recommended */}
        <SectionHeader title="Recommended for you" action="Browse all" onAction={() => navigation.navigate('Catalog')} />
        <View style={styles.recommendedList}>
          {recommended.map((c) => (
            <CourseRow key={c.id} course={c} onPress={onCourse} />
          ))}
        </View>

        {adminCourses.length > 0 ? (
          <>
            <SectionHeader title="Featured video lessons" />
            <View style={styles.featuredList}>
              {adminCourses.map((c) => (
                <Pressable
                  key={c.id}
                  style={styles.featuredCard}
                  onPress={() => navigation.navigate('CoursePreview', { courseId: c.id })}
                >
                  <View style={styles.featuredThumb}>
                    <Icon name="play-circle" size={32} color={colors.white} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.featuredTitle}>{c.title}</Text>
                    <Text style={styles.featuredOwner}>by {c.ownerName}</Text>
                    <Text style={styles.featuredMeta}>{c.enrolledCount} enrolled · Tap to watch</Text>
                  </View>
                  <Icon name="chevron-right" size={18} color={colors.muted} />
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(188,233,85,0.06)',
    right: -90,
    top: -90,
  },
  heroBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    gap: 4,
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  greeting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
  },
  hi: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
  },
  heroTitle: {
    fontFamily: fontFamily.heading,
    color: colors.white,
    fontSize: 22,
    lineHeight: 26,
    marginTop: 2,
    fontWeight: '700',
  },
  accent: {
    color: colors.accent,
  },
  scroll: {
    flex: 1,
  },
  scrollPad: {
    paddingBottom: 110,
  },
  continueWrap: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  continueCard: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    padding: 16,
  },
  continueRow: {
    flexDirection: 'row',
    gap: 12,
  },
  continueLabel: {
    fontFamily: fontFamily.body,
    fontSize: 10.5,
    color: colors.accent,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  continueTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    marginTop: 4,
    lineHeight: 21,
  },
  continueSub: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  continueProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  continuePct: {
    fontFamily: fontFamily.mono,
    fontSize: 11,
    fontWeight: '600',
    color: colors.accent,
  },
  statsWrap: {
    paddingHorizontal: 16,
    marginTop: 16,
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statNum: {
    fontFamily: fontFamily.heading,
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  statUnit: {
    fontSize: 13,
    color: colors.muted,
  },
  statLbl: {
    fontFamily: fontFamily.body,
    fontSize: 10.5,
    color: colors.muted,
    marginTop: 4,
    fontWeight: '500',
  },
  hScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  hItem: {
    width: 220,
  },
  recommendedList: {
    paddingHorizontal: 16,
    gap: 10,
  },
  whatsNewWrap: {
    paddingHorizontal: 16,
  },
  whatsNewCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  whatsNewIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsNewTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  whatsNewBody: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.bodyGreen,
  },
  featuredList: { paddingHorizontal: 16, gap: 10 },
  featuredCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    padding: 12,
  },
  featuredThumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredTitle: { fontFamily: fontFamily.heading, fontSize: 14.5, fontWeight: '700', color: colors.primary },
  featuredOwner: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.muted, marginTop: 2 },
  featuredMeta: { fontFamily: fontFamily.body, fontSize: 11, color: colors.muted, marginTop: 4 },
});

export default HomeScreen;
