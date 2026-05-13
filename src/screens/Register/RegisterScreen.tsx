import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Eyebrow, Icon, IconButton, LogoLockup } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { useAuth } from '@navigation/authContext';
import type { AuthStackScreenProps } from '@navigation/types';
import { checkPasswordPolicy, passwordPolicyHint } from '@utils/passwordPolicy';

const RegisterScreen = ({ navigation }: AuthStackScreenProps<'Register'>): JSX.Element => {
  const { registerLearner } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverResponse, setServerResponse] = useState<{ status: number; body: string } | null>(null);

  const policy = checkPasswordPolicy(pwd);

  const submit = async () => {
    setError(null);
    if (pwd !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (!agree) {
      setError('Please accept the terms to continue');
      return;
    }

    const base = process.env.EXPO_PUBLIC_AUTH_REGISTER_URL;
    if (!base) {
      setError('Sign-up endpoint is not configured. Set EXPO_PUBLIC_AUTH_REGISTER_URL in .env and restart Expo.');
      return;
    }
    const url = base.replace(/\/+$/, '') + '/auth/register';

    setSubmitting(true);
    setServerResponse(null);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ firstName, lastName, email, password: pwd }),
        signal: ctrl.signal,
      });

      const rawBody = await res.text();
      // Pretty-print JSON when possible; fall back to raw text otherwise.
      let prettyBody = rawBody;
      try {
        prettyBody = JSON.stringify(JSON.parse(rawBody), null, 2);
      } catch {
        /* not JSON — keep raw */
      }
      const captured = { status: res.status, body: prettyBody };
      setServerResponse(captured);
      console.log('[register] response', captured);

      if (!res.ok) {
        let msg = `Sign-up failed (${res.status})`;
        try {
          const parsed = JSON.parse(rawBody);
          if (parsed && typeof parsed.message === 'string') msg = parsed.message;
          else if (parsed && typeof parsed.error === 'string') msg = parsed.error;
        } catch {
          /* non-JSON body — keep default msg */
        }
        Alert.alert(`Sign-up failed · HTTP ${res.status}`, prettyBody || msg, [{ text: 'OK' }]);
        setError(msg);
        return;
      }

      // Reflect into the in-memory admin store so the Pending Registrations
      // demo UI still surfaces this signup. Swallow if the email already exists
      // locally — the backend POST is the source of truth here.
      try {
        registerLearner({ firstName, lastName, email, password: pwd });
      } catch {
        /* duplicate / policy issue locally — ignore */
      }
      Alert.alert(`Sign-up OK · HTTP ${res.status}`, prettyBody || '(empty body)', [{ text: 'OK' }]);
      setSubmitted(true);
    } catch (e) {
      const err = e as { name?: string; message?: string };
      const msg =
        err?.name === 'AbortError'
          ? 'Request timed out. Check the server is reachable at the configured URL.'
          : err?.message || 'Could not reach sign-up server';
      Alert.alert('Sign-up error', msg, [{ text: 'OK' }]);
      setError(msg);
      console.log('[register] error', err);
    } finally {
      clearTimeout(timer);
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <View style={styles.successWrap}>
          <View style={styles.successBadge}>
            <Icon name="clock" size={40} color={colors.primary} />
          </View>
          <Text style={styles.successHeading}>Registration submitted</Text>
          <Text style={styles.successBody}>
            Your request is awaiting Admin approval. You'll be notified once it's reviewed. You won't be able to sign in
            until your registration is approved.
          </Text>
          <View style={styles.successMeta}>
            <Text style={styles.successMetaLine}>Name · {firstName} {lastName}</Text>
            <Text style={styles.successMetaLine}>Email · {email}</Text>
            <Text style={styles.successMetaLine}>Status · Pending</Text>
          </View>
          {serverResponse ? (
            <View style={styles.responseBox}>
              <Text style={styles.responseHead}>Server response · HTTP {serverResponse.status}</Text>
              <ScrollView style={styles.responseScroll}>
                <Text style={styles.responseBody}>{serverResponse.body || '(empty body)'}</Text>
              </ScrollView>
            </View>
          ) : null}
          <Button variant="primary" size="lg" block onPress={() => navigation.navigate('SignIn')}>
            Back to sign in
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.darkTop}>
        <View style={styles.topRow}>
          <IconButton name="arrow-left" color={colors.white} onPress={() => navigation.goBack()} />
          <LogoLockup height={20} reversed />
        </View>
        <Eyebrow dark>Create account</Eyebrow>
        <Text style={styles.heading}>
          Join EduPath.{'\n'}
          <Text style={styles.headingAccent}>Start learning today.</Text>
        </Text>
        <Text style={styles.headingSub}>It takes less than a minute. No credit card required.</Text>
      </View>

      <ScrollView style={styles.formScroll} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <View style={styles.nameRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>First name</Text>
            <View style={styles.inputWrap}>
              <Icon name="user" size={16} color={colors.muted} />
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                style={styles.input}
                autoCapitalize="words"
                placeholder="Jane"
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Last name</Text>
            <View style={styles.inputWrap}>
              <Icon name="user" size={16} color={colors.muted} />
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                style={styles.input}
                autoCapitalize="words"
                placeholder="Doe"
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>
        </View>

        <Text style={styles.label}>Email address</Text>
        <View style={styles.inputWrap}>
          <Icon name="mail" size={16} color={colors.muted} />
          <TextInput
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="you@example.com"
            placeholderTextColor={colors.muted}
          />
        </View>

        <Text style={styles.label}>Password</Text>
        <View style={styles.inputWrap}>
          <Icon name="lock" size={16} color={colors.muted} />
          <TextInput
            value={pwd}
            onChangeText={setPwd}
            style={styles.input}
            secureTextEntry={!showPwd}
            placeholder="≥10 chars · upper · lower · digit · symbol"
            placeholderTextColor={colors.muted}
          />
          <Pressable onPress={() => setShowPwd((s) => !s)} hitSlop={8}>
            <Icon name={showPwd ? 'eye-off' : 'eye'} size={16} color={colors.muted} />
          </Pressable>
        </View>
        {pwd ? (
          <View style={styles.policyBox}>
            <Text style={[styles.policyText, policy.ok ? styles.policyOk : styles.policyBad]}>
              {policy.ok ? '✓ Password meets all requirements' : `Missing: ${policy.reasons.join(', ')}`}
            </Text>
          </View>
        ) : (
          <Text style={styles.policyHint}>{passwordPolicyHint}</Text>
        )}

        <Text style={styles.label}>Confirm password</Text>
        <View style={styles.inputWrap}>
          <Icon name="lock" size={16} color={colors.muted} />
          <TextInput
            value={confirm}
            onChangeText={setConfirm}
            style={styles.input}
            secureTextEntry={!showPwd}
            placeholder="Re-enter password"
            placeholderTextColor={colors.muted}
          />
        </View>

        <Pressable style={styles.agreeRow} onPress={() => setAgree((a) => !a)}>
          <View style={[styles.checkbox, agree && styles.checkboxOn]}>
            {agree && <Icon name="check" size={12} strokeWidth={3} color={colors.primary} />}
          </View>
          <Text style={styles.agreeText}>
            I agree to the <Text style={styles.link}>Terms of Service</Text> and{' '}
            <Text style={styles.link}>Privacy Policy</Text>.
          </Text>
        </Pressable>

        {error ? (
          <View style={styles.errorBox}>
            <Icon name="alert-triangle" size={14} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Button variant="primary" size="lg" block iconAfter="arrow-right" onPress={submit} disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Already have an account?{' '}
            <Text style={styles.footerLink} onPress={() => navigation.navigate('SignIn')}>
              Sign in
            </Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  darkTop: {
    backgroundColor: colors.primary,
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 28 },
  heading: {
    fontFamily: fontFamily.heading,
    fontSize: 26,
    fontWeight: '700',
    color: colors.white,
    marginTop: 12,
    lineHeight: 30,
  },
  headingAccent: { color: colors.accent },
  headingSub: { color: 'rgba(255,255,255,0.65)', marginTop: 8, fontFamily: fontFamily.body, fontSize: 14 },
  formScroll: { flex: 1 },
  form: { padding: 24, paddingTop: 24 },
  label: { fontFamily: fontFamily.body, fontSize: 12, fontWeight: '600', color: colors.bodyGreen, marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: colors.surface,
    marginBottom: 14,
  },
  input: { flex: 1, fontFamily: fontFamily.body, fontSize: 14, color: colors.primary, padding: 0 },
  agreeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 6, marginBottom: 16 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  agreeText: { flex: 1, fontFamily: fontFamily.body, fontSize: 13, color: colors.bodyGreen, lineHeight: 19 },
  link: { color: colors.primary, fontWeight: '700' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.errorBg,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  errorText: { flex: 1, fontFamily: fontFamily.body, fontSize: 13, color: colors.error, fontWeight: '500' },
  footer: { alignItems: 'center', marginTop: 24 },
  footerText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.bodyGreen },
  footerLink: { color: colors.primary, fontWeight: '700' },
  nameRow: { flexDirection: 'row', gap: 10 },
  policyBox: { marginTop: -8, marginBottom: 14 },
  policyText: { fontFamily: fontFamily.body, fontSize: 12, fontWeight: '500' },
  policyOk: { color: colors.successDeep },
  policyBad: { color: colors.warning },
  policyHint: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.muted, marginTop: -8, marginBottom: 14 },
  successWrap: { flex: 1, padding: 28, alignItems: 'center', justifyContent: 'center', gap: 18 },
  successBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successHeading: {
    fontFamily: fontFamily.heading,
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
  },
  successBody: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: colors.bodyGreen,
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: 8,
  },
  successMeta: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 14,
    gap: 4,
  },
  successMetaLine: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.primary,
    fontWeight: '500',
  },
  responseBox: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 12,
    gap: 6,
  },
  responseHead: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    fontWeight: '700',
    color: colors.bodyGreen,
  },
  responseScroll: {
    maxHeight: 180,
  },
  responseBody: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: colors.primary,
  },
});

export default RegisterScreen;
