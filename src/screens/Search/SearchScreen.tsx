import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, CourseRow, Icon, IconButton, SearchBar } from '@components/index';
import { COURSES } from '@data/index';
import { colors, fontFamily } from '@constants/theme';
import type { AppStackScreenProps } from '@navigation/types';
import type { Course } from '@models/course';

const RECENTS = ['linear equations', 'states of matter', 'essay writing'];
const TRENDING = ['Mathematics', 'Statistics', 'Communication', 'Programming'];

const SearchScreen = ({ navigation }: AppStackScreenProps<'Search'>): JSX.Element => {
  const [q, setQ] = useState('');
  const onCourse = (c: Course) => navigation.navigate('CourseDetail', { course: c });

  const results = q.trim()
    ? COURSES.filter((c) =>
        `${c.title} ${c.short} ${c.tag}`.toLowerCase().includes(q.toLowerCase()),
      )
    : [];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.appbar}>
        <IconButton name="arrow-left" onPress={() => navigation.goBack()} />
        <View style={{ flex: 1 }}>
          <SearchBar
            placeholder="Search courses, lessons, instructors…"
            value={q}
            onChangeText={setQ}
            autoFocus
            trailingIcon={q ? 'x' : undefined}
            onTrailingPress={() => setQ('')}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        {!q ? (
          <>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Recent searches</Text>
              <Pressable hitSlop={8}>
                <Text style={styles.clearText}>Clear</Text>
              </Pressable>
            </View>
            {RECENTS.map((r) => (
              <Pressable key={r} style={styles.recentRow} onPress={() => setQ(r)}>
                <Icon name="history" size={16} color={colors.muted} />
                <Text style={styles.recentText}>{r}</Text>
                <Icon name="arrow-up-left" size={16} color={colors.muted} />
              </Pressable>
            ))}

            <View style={[styles.sectionHead, { marginTop: 20 }]}>
              <Text style={styles.sectionTitle}>Trending topics</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {TRENDING.map((t) => (
                <Chip key={t} label={t} icon="trending-up" onPress={() => setQ(t)} />
              ))}
            </ScrollView>

            <View style={[styles.sectionHead, { marginTop: 24 }]}>
              <Text style={styles.sectionTitle}>Popular courses</Text>
            </View>
            <View style={styles.popularList}>
              {COURSES.slice(0, 3).map((c) => (
                <CourseRow key={c.id} course={c} onPress={onCourse} />
              ))}
            </View>
          </>
        ) : results.length > 0 ? (
          <View style={{ padding: 16 }}>
            <Text style={styles.resultCount}>
              {results.length} result{results.length === 1 ? '' : 's'} for "
              <Text style={{ color: colors.primary, fontWeight: '700' }}>{q}</Text>"
            </Text>
            <View style={{ gap: 10 }}>
              {results.map((c) => (
                <CourseRow key={c.id} course={c} onPress={onCourse} />
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Icon name="search-x" size={28} color={colors.bodyGreen} />
            </View>
            <Text style={styles.emptyTitle}>No matches</Text>
            <Text style={styles.emptyBody}>Try a broader term, or browse by category.</Text>
            <Button variant="secondary" size="sm" style={{ marginTop: 14 }} onPress={() => navigation.goBack()}>
              Back to browse
            </Button>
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
  appbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
    gap: 12,
  },
  sectionHead: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
    fontWeight: '600',
  },
  clearText: {
    fontFamily: fontFamily.body,
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  recentText: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  chipRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingVertical: 8,
  },
  popularList: {
    paddingHorizontal: 16,
    gap: 10,
  },
  resultCount: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.muted,
    marginBottom: 12,
  },
  empty: {
    paddingVertical: 60,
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
});

export default SearchScreen;
