import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Chip, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { listCourses } from '@services/admin';
import { formatDate, relativeTime } from '@utils/format';
import type { AdminCourse, AdminCourseStatus } from '@models/enrollment';
import type { AdminStackScreenProps } from '@navigation/types';

type Filter = AdminCourseStatus | 'all';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'published', label: 'Published' },
];

const CoursesListScreen = ({ navigation, route }: AdminStackScreenProps<'CoursesList'>): JSX.Element => {
  const [status, setStatus] = useState<Filter>(route.params?.status ?? 'all');
  const [search, setSearch] = useState('');
  const [version, setVersion] = useState(0);

  const data = useMemo(
    () => listCourses({ status, search, page: 1, pageSize: 50 }),
    [status, search, version],
  );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar
        title="Courses"
        back
        onBack={() => navigation.goBack()}
        right={<Button variant="primary" size="sm" icon="plus" onPress={() => navigation.navigate('CourseEditor', {})}>New</Button>}
      />

      <View style={styles.toolbar}>
        <View style={styles.searchWrap}>
          <Icon name="search" size={16} color={colors.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search course titles"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            style={styles.searchInput}
          />
        </View>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
          {FILTERS.map((f) => (
            <Chip key={f.value} label={f.label} active={status === f.value} onPress={() => setStatus(f.value)} />
          ))}
        </View>
      </View>

      <FlatList
        data={data.items}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListHeaderComponent={<Text style={styles.count}>{data.total} course{data.total === 1 ? '' : 's'}</Text>}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="book-open" size={28} color={colors.muted} />
            <Text style={styles.emptyText}>No courses yet.</Text>
            <Button variant="primary" size="md" icon="plus" onPress={() => navigation.navigate('CourseEditor', {})}>
              Create the first course
            </Button>
          </View>
        }
        renderItem={({ item }) => <Row course={item} onPress={() => navigation.navigate('CourseEditor', { courseId: item.id })} />}
        onRefresh={() => setVersion((v) => v + 1)}
        refreshing={false}
      />
    </SafeAreaView>
  );
};

const Row = ({ course, onPress }: { course: AdminCourse; onPress: () => void }) => {
  const isPublished = course.status === 'published';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{course.title}</Text>
        <Text style={styles.owner}>by {course.ownerName}</Text>
        <Text style={styles.meta}>
          {course.enrolledCount} enrolled · Updated {relativeTime(course.updatedAt)} · Created {formatDate(course.createdAt)}
        </Text>
      </View>
      <View style={[styles.pill, isPublished ? styles.pillPub : styles.pillDraft]}>
        <Text style={[styles.pillText, { color: isPublished ? colors.successDeep : colors.warning }]}>
          {isPublished ? 'Published' : 'Draft'}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  toolbar: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8, gap: 4, borderBottomWidth: 1, borderBottomColor: colors.stroke2 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.stroke, backgroundColor: colors.surface },
  searchInput: { flex: 1, fontFamily: fontFamily.body, fontSize: 13.5, color: colors.primary, padding: 0 },
  list: { padding: 16, paddingBottom: 24 },
  sep: { height: 10 },
  count: { fontFamily: fontFamily.body, fontSize: 11, color: colors.muted, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.stroke, padding: 14 },
  rowPressed: { backgroundColor: colors.surface2 },
  title: { fontFamily: fontFamily.heading, fontSize: 15, fontWeight: '700', color: colors.primary },
  owner: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted, marginTop: 2 },
  meta: { fontFamily: fontFamily.body, fontSize: 11, color: colors.muted, marginTop: 6 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.full },
  pillPub: { backgroundColor: colors.successBg },
  pillDraft: { backgroundColor: colors.warningBg },
  pillText: { fontFamily: fontFamily.body, fontSize: 11, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 64, gap: 12 },
  emptyText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted },
});

export default CoursesListScreen;
