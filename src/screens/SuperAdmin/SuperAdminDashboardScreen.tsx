import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { AppBar, Button, Icon, IconButton } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { useAuth } from '@navigation/authContext';
import { getDashboardCounts } from '@services/admin';
import type { SuperAdminStackScreenProps } from '@navigation/types';

type Metric = {
  key: string;
  label: string;
  value: number;
  icon: string;
  tone: 'accent' | 'warn' | 'info' | 'success' | 'neutral';
  navigate: () => void;
};

const TONE_BG: Record<Metric['tone'], string> = {
  accent: colors.accent,
  warn: colors.warningBg,
  info: colors.infoBg,
  success: colors.successBg,
  neutral: colors.surface2,
};
const TONE_FG: Record<Metric['tone'], string> = {
  accent: colors.primary,
  warn: colors.warning,
  info: colors.info,
  success: colors.successDeep,
  neutral: colors.primary,
};

const SuperAdminDashboardScreen = ({
  navigation,
}: SuperAdminStackScreenProps<'Dashboard'>): JSX.Element => {
  const { currentUser, signOut } = useAuth();
  const [version, setVersion] = useState(0);
  // Refresh metrics whenever the screen regains focus so post-action counts
  // (registrations approved, courses published, etc.) reflect immediately.
  useFocusEffect(useCallback(() => setVersion((v) => v + 1), []));
  const counts = useMemo(() => getDashboardCounts(), [version]);
  const { width } = useWindowDimensions();
  const cardW = (width - 16 * 2 - 12) / 2;

  const metrics: Metric[] = [
    {
      key: 'p_students',
      label: 'Pending registrations',
      value: counts.pendingStudents,
      icon: 'user-check',
      tone: 'warn',
      navigate: () => navigation.navigate('PendingRegistrations'),
    },
    {
      key: 'p_enroll',
      label: 'Pending enrolments',
      value: counts.pendingEnrollments,
      icon: 'inbox',
      tone: 'info',
      navigate: () => navigation.navigate('EnrollmentRequests'),
    },
    {
      key: 'drafts',
      label: 'Draft courses',
      value: counts.draftCourses,
      icon: 'file-pen',
      tone: 'neutral',
      navigate: () => navigation.navigate('CoursesList', { status: 'draft' }),
    },
    {
      key: 'pub',
      label: 'Published courses',
      value: counts.publishedCourses,
      icon: 'book-open',
      tone: 'success',
      navigate: () => navigation.navigate('CoursesList', { status: 'published' }),
    },
    {
      key: 'enrolled',
      label: 'Enrolled students',
      value: counts.enrolledStudents,
      icon: 'users',
      tone: 'accent',
      navigate: () => navigation.navigate('StudentsList'),
    },
  ];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar
        title="Super admin"
        right={
          <>
            <IconButton name="shield-check" onPress={() => navigation.navigate('AdminList')} />
            <IconButton name="scroll-text" onPress={() => navigation.navigate('AuditLog')} />
            <Button variant="ghost" size="sm" icon="log-out" onPress={signOut}>
              Sign out
            </Button>
          </>
        }
      />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.greet}>Hi {currentUser?.firstName ?? 'Super admin'},</Text>
        <Text style={styles.sub}>Here's what needs your attention today.</Text>

        <View style={styles.grid}>
          {metrics.map((m) => (
            <Pressable
              key={m.key}
              onPress={m.navigate}
              style={[styles.card, { width: cardW, backgroundColor: TONE_BG[m.tone] }]}
            >
              <View style={styles.cardHead}>
                <Icon name={m.icon} size={18} color={TONE_FG[m.tone]} />
                <Icon name="chevron-right" size={16} color={TONE_FG[m.tone]} />
              </View>
              <Text style={[styles.cardValue, { color: TONE_FG[m.tone] }]}>{m.value}</Text>
              <Text style={[styles.cardLabel, { color: TONE_FG[m.tone] }]}>{m.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Quick actions</Text>
        <View style={styles.actions}>
          <Button
            variant="dark"
            size="md"
            icon="plus"
            block
            onPress={() => navigation.navigate('CourseEditor', {})}
          >
            New course
          </Button>
          <Button
            variant="secondary"
            size="md"
            icon="user-search"
            block
            onPress={() => navigation.navigate('StudentsList')}
          >
            Browse students
          </Button>
          <Button
            variant="ghost"
            size="md"
            icon="refresh-cw"
            block
            onPress={() => setVersion((v) => v + 1)}
          >
            Refresh metrics
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  body: { padding: 16, paddingBottom: 32 },
  greet: { fontFamily: fontFamily.heading, fontSize: 22, fontWeight: '700', color: colors.primary, marginTop: 4 },
  sub: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    borderRadius: radii.lg,
    padding: 14,
    minHeight: 100,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.stroke2,
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardValue: { fontFamily: fontFamily.heading, fontSize: 28, fontWeight: '800', marginTop: 6, letterSpacing: -0.6 },
  cardLabel: { fontFamily: fontFamily.body, fontSize: 12, fontWeight: '600', opacity: 0.85 },
  sectionTitle: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 24,
    marginBottom: 8,
  },
  actions: { gap: 10 },
});

export default SuperAdminDashboardScreen;
