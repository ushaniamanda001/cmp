import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Icon, YouTubeEmbed } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { getCourse } from '@services/admin';
import { formatDate } from '@utils/format';
type Props = {
  route: { params: { courseId: string } };
  navigation: { goBack: () => void };
};

const CoursePreviewScreen = ({ route, navigation }: Props): JSX.Element => {
  const { courseId } = route.params;
  const course = useMemo(() => getCourse(courseId), [courseId]);

  if (!course) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <AppBar title="Course" back onBack={() => navigation.goBack()} />
        <View style={styles.missing}>
          <Icon name="book-x" size={28} color={colors.muted} />
          <Text style={styles.missingText}>This course is no longer available.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Course" back onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <YouTubeEmbed url={course.youtubeUrl} />

        <View style={styles.head}>
          <View style={[styles.statusPill, course.status === 'published' ? styles.pillPub : styles.pillDraft]}>
            <Text style={[styles.statusText, { color: course.status === 'published' ? colors.successDeep : colors.warning }]}>
              {course.status === 'published' ? 'Published' : 'Draft preview'}
            </Text>
          </View>
          <Text style={styles.title}>{course.title}</Text>
          <Text style={styles.owner}>by {course.ownerName}</Text>
        </View>

        <Text style={styles.sectionLabel}>About this course</Text>
        <Text style={styles.body_text}>{course.description || 'No description provided yet.'}</Text>

        <View style={styles.metaRow}>
          <Meta label="Enrolled" value={`${course.enrolledCount}`} />
          <Meta label="Created" value={formatDate(course.createdAt)} />
          <Meta label="Updated" value={formatDate(course.updatedAt)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const Meta = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flex: 1 }}>
    <Text style={styles.metaLabel}>{label}</Text>
    <Text style={styles.metaValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  body: { padding: 16, paddingBottom: 32, gap: 14 },
  head: { gap: 6 },
  statusPill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.full },
  pillPub: { backgroundColor: colors.successBg },
  pillDraft: { backgroundColor: colors.warningBg },
  statusText: { fontFamily: fontFamily.body, fontSize: 11, fontWeight: '700' },
  title: { fontFamily: fontFamily.heading, fontSize: 22, fontWeight: '700', color: colors.primary, marginTop: 4 },
  owner: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted },
  sectionLabel: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginTop: 4,
  },
  body_text: { fontFamily: fontFamily.body, fontSize: 14, lineHeight: 20, color: colors.bodyGreen },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 14,
    marginTop: 4,
  },
  metaLabel: { fontFamily: fontFamily.body, fontSize: 10, color: colors.muted, letterSpacing: 0.4, textTransform: 'uppercase' },
  metaValue: { fontFamily: fontFamily.body, fontSize: 13, color: colors.primary, fontWeight: '600', marginTop: 2 },
  missing: { padding: 32, alignItems: 'center', gap: 12 },
  missingText: { fontFamily: fontFamily.body, fontSize: 14, color: colors.muted },
});

export default CoursePreviewScreen;
