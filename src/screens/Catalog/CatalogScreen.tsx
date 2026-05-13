import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppBar,
  Button,
  Chip,
  CourseCard,
  Eyebrow,
  Icon,
  IconButton,
  SearchBar,
  SectionHeader,
} from '@components/index';
import { COURSES } from '@data/index';
import { colors, fontFamily, radii } from '@constants/theme';
import type { AppTabScreenProps } from '@navigation/types';
import type { Course, CourseKind } from '@models/course';
import { listCourses } from '@services/admin';
import { parseYouTubeId } from '@utils/youtube';

type CategoryId = 'all' | CourseKind;

const CATEGORIES: { id: CategoryId; label: string; ico: string }[] = [
  { id: 'all', label: 'All', ico: 'layout-grid' },
  { id: 'math', label: 'Math', ico: 'calculator' },
  { id: 'sci', label: 'Science', ico: 'flask-conical' },
  { id: 'lit', label: 'Language', ico: 'book-open' },
  { id: 'soc', label: 'Social', ico: 'landmark' },
  { id: 'code', label: 'Tech', ico: 'code-2' },
  { id: 'biz', label: 'Business', ico: 'briefcase' },
];

const CatalogScreen = ({ navigation }: AppTabScreenProps<'Catalog'>): JSX.Element => {
  const [cat, setCat] = useState<CategoryId>('all');
  const filtered = cat === 'all' ? COURSES : COURSES.filter((c) => c.kind === cat);
  const onCourse = (c: Course) => navigation.navigate('CourseDetail', { course: c });
  const onSearch = () => navigation.navigate('Search');
  const adminCourses = useMemo(
    () => listCourses({ status: 'published', page: 1, pageSize: 20 }).items.filter((c) => parseYouTubeId(c.youtubeUrl)),
    [],
  );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Browse courses" right={<IconButton name="search" onPress={onSearch} />} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
          <SearchBar placeholder="Search courses…" editable={false} onPress={onSearch} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} icon={c.ico} active={cat === c.id} onPress={() => setCat(c.id)} />
          ))}
        </ScrollView>

        {/* Featured banner */}
        <View style={styles.featuredWrap}>
          <View style={styles.featured}>
            <View style={styles.featuredGlow} pointerEvents="none" />
            <View style={{ flex: 1 }}>
              <Eyebrow dark>Featured this month</Eyebrow>
              <Text style={styles.featuredTitle}>
                Build a stronger <Text style={{ color: colors.accent }}>foundation</Text>
              </Text>
              <Text style={styles.featuredBody}>The 4-course bundle most enrolled learners pick to start.</Text>
              <Button size="sm" variant="primary" iconAfter="arrow-right" style={{ marginTop: 12 }}>
                Explore bundle
              </Button>
            </View>
            <Icon name="trophy" size={64} strokeWidth={1.2} color="rgba(188,233,85,0.55)" />
          </View>
        </View>

        {adminCourses.length > 0 ? (
          <>
            <SectionHeader title="Video lessons from your instructors" />
            <View style={styles.adminList}>
              {adminCourses.map((c) => (
                <Pressable
                  key={c.id}
                  style={styles.adminCard}
                  onPress={() => navigation.navigate('CoursePreview', { courseId: c.id })}
                >
                  <View style={styles.adminThumb}>
                    <Icon name="play-circle" size={28} color={colors.white} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.adminTitle}>{c.title}</Text>
                    <Text style={styles.adminMeta}>by {c.ownerName} · {c.enrolledCount} enrolled</Text>
                  </View>
                  <Icon name="chevron-right" size={18} color={colors.muted} />
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        <SectionHeader title={cat === 'all' ? 'All courses' : `${CATEGORIES.find((c) => c.id === cat)?.label} courses`} />

        {filtered.length > 0 ? (
          <View style={styles.grid}>
            {filtered.map((c) => (
              <View key={c.id} style={styles.gridItem}>
                <CourseCard course={c} onPress={onCourse} showProgress={false} />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Icon name="search-x" size={28} color={colors.bodyGreen} />
            </View>
            <Text style={styles.emptyTitle}>No courses in this category yet</Text>
            <Text style={styles.emptyBody}>Check back soon — new content arrives every month.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  chipRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  featuredWrap: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  featured: {
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    overflow: 'hidden',
  },
  featuredGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(188,233,85,0.06)',
    right: -60,
    bottom: -60,
  },
  featuredTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    marginTop: 10,
    marginBottom: 6,
    lineHeight: 24,
  },
  featuredBody: {
    fontFamily: fontFamily.body,
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12.5,
  },
  grid: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    width: '47.5%',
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
  adminList: { paddingHorizontal: 16, gap: 10, marginBottom: 8 },
  adminCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    padding: 12,
  },
  adminThumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminTitle: { fontFamily: fontFamily.heading, fontSize: 14.5, fontWeight: '700', color: colors.primary },
  adminMeta: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.muted, marginTop: 2 },
});

export default CatalogScreen;
