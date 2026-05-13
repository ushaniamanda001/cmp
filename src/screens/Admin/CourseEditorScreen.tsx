import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Icon, YouTubeEmbed } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { getCourse, upsertCourse, publishCourse, unpublishCourse } from '@services/admin';
import { useAuth } from '@navigation/authContext';
import type { AdminCourseStatus } from '@models/enrollment';
import type { AdminStackScreenProps } from '@navigation/types';
import { parseYouTubeId } from '@utils/youtube';

const CourseEditorScreen = ({ route, navigation }: AdminStackScreenProps<'CourseEditor'>): JSX.Element => {
  const courseId = route.params?.courseId;
  const { currentUser } = useAuth();
  const existing = useMemo(() => (courseId ? getCourse(courseId) : null), [courseId]);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [youtubeUrl, setYoutubeUrl] = useState(existing?.youtubeUrl ?? '');
  const [status, setStatus] = useState<AdminCourseStatus>(existing?.status ?? 'draft');
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(existing?.id ?? null);

  const youtubeId = parseYouTubeId(youtubeUrl);
  const youtubeInvalid = youtubeUrl.trim().length > 0 && !youtubeId;

  const save = (publishOnSave: boolean) => {
    if (!currentUser) return;
    setError(null);
    if (youtubeInvalid) {
      setError('Enter a valid YouTube URL or 11-character video ID.');
      return;
    }
    try {
      const next: AdminCourseStatus = publishOnSave ? 'published' : status;
      const saved = upsertCourse(currentUser.uid, {
        id: savedId ?? undefined,
        title,
        description,
        status: next,
        youtubeUrl,
      });
      setSavedId(saved.id);
      setStatus(saved.status);
      Alert.alert(
        publishOnSave ? 'Course published' : 'Course saved as draft',
        publishOnSave
          ? `"${saved.title}" is now visible to students.`
          : `"${saved.title}" is saved. Publish when ready.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save course');
    }
  };

  const togglePublish = () => {
    if (!savedId || !currentUser) return;
    try {
      const next = status === 'published' ? unpublishCourse(currentUser.uid, savedId) : publishCourse(currentUser.uid, savedId);
      setStatus(next.status);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not change status');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title={existing ? 'Edit course' : 'New course'} back onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Title</Text>
        <View style={styles.inputWrap}>
          <Icon name="book-open" size={16} color={colors.muted} />
          <TextInput
            value={title}
            onChangeText={setTitle}
            style={styles.input}
            placeholder="e.g. Introduction to Statistics"
            placeholderTextColor={colors.muted}
          />
        </View>

        <Text style={styles.label}>Description</Text>
        <View style={[styles.inputWrap, styles.multilineWrap]}>
          <TextInput
            value={description}
            onChangeText={setDescription}
            style={[styles.input, { minHeight: 120, textAlignVertical: 'top' }]}
            placeholder="What will students learn? Prerequisites? Pacing?"
            placeholderTextColor={colors.muted}
            multiline
          />
        </View>

        <Text style={styles.label}>YouTube video link</Text>
        <View style={styles.inputWrap}>
          <Icon name="youtube" size={16} color={colors.muted} />
          <TextInput
            value={youtubeUrl}
            onChangeText={setYoutubeUrl}
            style={styles.input}
            placeholder="https://www.youtube.com/watch?v=…  or  11-char ID"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>
        {youtubeInvalid ? (
          <Text style={styles.policyBad}>Not a recognised YouTube URL or ID.</Text>
        ) : youtubeId ? (
          <View style={{ marginBottom: 14 }}>
            <Text style={styles.previewLabel}>Embed preview (what students will see)</Text>
            <YouTubeEmbed url={youtubeUrl} />
            <Text style={styles.previewNote}>
              Students see the player only — the raw link is never displayed.
            </Text>
          </View>
        ) : (
          <Text style={styles.hint}>Optional. Leave blank for a course without a featured video.</Text>
        )}

        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Status</Text>
          <View style={[styles.statusPill, status === 'published' ? styles.statusPub : styles.statusDraft]}>
            <Text style={[styles.statusText, { color: status === 'published' ? colors.successDeep : colors.warning }]}>
              {status === 'published' ? 'Published' : 'Draft'}
            </Text>
          </View>
        </View>

        {savedId ? (
          <Button
            variant="ghost"
            size="md"
            block
            icon="play-circle"
            onPress={() => navigation.navigate('CoursePreview', { courseId: savedId })}
          >
            Preview as student
          </Button>
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Icon name="alert-triangle" size={14} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Button variant="secondary" size="lg" block icon="save" onPress={() => save(false)}>
            Save as draft
          </Button>
          {savedId ? (
            <Button variant="primary" size="lg" block icon={status === 'published' ? 'eye-off' : 'send'} onPress={togglePublish}>
              {status === 'published' ? 'Unpublish' : 'Publish now'}
            </Button>
          ) : (
            <Button variant="primary" size="lg" block icon="send" onPress={() => save(true)}>
              Save and publish
            </Button>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  body: { padding: 20, paddingBottom: 32 },
  label: { fontFamily: fontFamily.body, fontSize: 12, fontWeight: '600', color: colors.bodyGreen, marginBottom: 6, marginTop: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: colors.surface,
    marginBottom: 12,
  },
  multilineWrap: { alignItems: 'flex-start' },
  input: { flex: 1, fontFamily: fontFamily.body, fontSize: 14, color: colors.primary, padding: 0 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 },
  statusLabel: { fontFamily: fontFamily.body, fontSize: 12, fontWeight: '600', color: colors.bodyGreen },
  statusPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radii.full },
  statusPub: { backgroundColor: colors.successBg },
  statusDraft: { backgroundColor: colors.warningBg },
  statusText: { fontFamily: fontFamily.body, fontSize: 11, fontWeight: '700' },
  previewLabel: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  previewNote: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.muted, marginTop: 6 },
  policyBad: { fontFamily: fontFamily.body, fontSize: 12, color: colors.error, marginTop: -8, marginBottom: 14 },
  hint: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.muted, marginTop: -8, marginBottom: 14 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.errorBg, borderRadius: radii.md, paddingHorizontal: 12, paddingVertical: 10, marginTop: 12 },
  errorText: { flex: 1, fontFamily: fontFamily.body, fontSize: 13, color: colors.error, fontWeight: '500' },
  actions: { gap: 10, marginTop: 20 },
});

export default CourseEditorScreen;
