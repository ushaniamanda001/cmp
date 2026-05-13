// Sprint 1 smoke screen. Visible only when __DEV__ is true. Not registered
// in any navigator — render directly from a temporary entry while exercising
// the API client during Sprint 1 verification. Delete once Sprint 2 ships
// a real SignIn flow against the same backend.

import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { request, ApiError, isApiError } from '@services/api';
import { env } from '@constants/env';
import { colors, fontFamily, fontSize, radii, spacing } from '@constants/theme';

type Outcome =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ok'; status: number; body: string }
  | { kind: 'err'; status: number; code: string; message: string; requestId: string };

const formatBody = (b: unknown): string => {
  if (b === undefined) return '(no body)';
  try {
    return JSON.stringify(b, null, 2);
  } catch {
    return String(b);
  }
};

const DevSmokeScreen = (): JSX.Element | null => {
  // eslint-disable-next-line no-undef
  if (!__DEV__) return null;

  const [healthz, setHealthz]   = useState<Outcome>({ kind: 'idle' });
  const [register, setRegister] = useState<Outcome>({ kind: 'idle' });

  const run = async <T,>(
    setter: (o: Outcome) => void,
    fn: () => Promise<T>,
  ): Promise<void> => {
    setter({ kind: 'loading' });
    try {
      const body = await fn();
      setter({ kind: 'ok', status: 200, body: formatBody(body) });
    } catch (e) {
      if (isApiError(e)) {
        const err = e as ApiError;
        setter({
          kind:      'err',
          status:    err.status,
          code:      err.code,
          message:   err.message,
          requestId: err.requestId,
        });
      } else {
        setter({
          kind:      'err',
          status:    0,
          code:      'NETWORK',
          message:   e instanceof Error ? e.message : String(e),
          requestId: '',
        });
      }
    }
  };

  const callHealthz = (): Promise<void> =>
    run(setHealthz, () => request<{ status: string }>({
      method: 'GET',
      path:   '/healthz',
      auth:   false,
    }));

  const callRegister = (): Promise<void> =>
    run(setRegister, () => request<{ message: string }>({
      method: 'POST',
      path:   '/auth/register',
      auth:   false,
      body: {
        firstName: 'Smoke',
        lastName:  'Test',
        email:     `smoke-${Date.now()}@example.com`,
        password:  'SmokeTest!Pass99',
      },
    }));

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.heading}>Dev Smoke</Text>
        <Text style={styles.sub}>Base URL: {env.apiBaseUrl}</Text>

        <Section title="GET /healthz (public)" outcome={healthz} onRun={callHealthz} />
        <Section title="POST /auth/register (public)" outcome={register} onRun={callRegister} />

        <Text style={styles.footnote}>
          This screen exists only in __DEV__ builds. Sprint 2 replaces it with the real SignIn flow.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

type SectionProps = { title: string; outcome: Outcome; onRun: () => void | Promise<void> };

const Section = ({ title, outcome, onRun }: SectionProps): JSX.Element => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <Pressable
      onPress={onRun}
      style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
      disabled={outcome.kind === 'loading'}
    >
      {outcome.kind === 'loading'
        ? <ActivityIndicator color={colors.white} />
        : <Text style={styles.btnText}>Run</Text>}
    </Pressable>
    <OutcomeView outcome={outcome} />
  </View>
);

const OutcomeView = ({ outcome }: { outcome: Outcome }): JSX.Element | null => {
  if (outcome.kind === 'idle')    return null;
  if (outcome.kind === 'loading') return null;
  if (outcome.kind === 'ok') {
    return (
      <View style={[styles.result, styles.ok]}>
        <Text style={styles.resultLabel}>OK · HTTP {outcome.status}</Text>
        <Text style={styles.code}>{outcome.body}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.result, styles.err]}>
      <Text style={styles.resultLabel}>
        ERR · HTTP {outcome.status} · {outcome.code}
      </Text>
      <Text style={styles.code}>{outcome.message}</Text>
      {outcome.requestId
        ? <Text style={styles.rid}>requestId: {outcome.requestId}</Text>
        : null}
    </View>
  );
};

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: colors.pageBg },
  body:    { padding: spacing.s5, gap: spacing.s5 },
  heading: { fontFamily: fontFamily.heading, fontSize: fontSize.h2, color: colors.primary },
  sub:     { fontFamily: fontFamily.body, fontSize: fontSize.bodyXs, color: colors.muted },
  section: { gap: spacing.s2 },
  sectionTitle: { fontFamily: fontFamily.heading, fontSize: fontSize.body, color: colors.primary },
  btn: {
    backgroundColor: colors.primary,
    borderRadius:    radii.md,
    paddingVertical: 10,
    alignItems:      'center',
  },
  btnPressed: { opacity: 0.85 },
  btnText: { fontFamily: fontFamily.heading, color: colors.white, fontSize: fontSize.body },
  result: {
    borderRadius:    radii.md,
    padding:         spacing.s4,
    borderWidth:     1,
  },
  ok:  { borderColor: colors.success, backgroundColor: colors.successBg },
  err: { borderColor: colors.error,   backgroundColor: colors.errorBg },
  resultLabel: { fontFamily: fontFamily.heading, color: colors.primary, fontSize: fontSize.bodyXs, marginBottom: 4 },
  code: { fontFamily: fontFamily.mono, color: colors.primary, fontSize: fontSize.micro },
  rid:  { fontFamily: fontFamily.mono, color: colors.muted, fontSize: fontSize.tiny, marginTop: 6 },
  footnote: { fontFamily: fontFamily.body, color: colors.muted, fontSize: fontSize.micro, marginTop: spacing.s5 },
});

export default DevSmokeScreen;
