import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Eyebrow, Icon, IconButton, LogoLockup } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { useAuth } from '@navigation/authContext';
import type { AuthStackScreenProps } from '@navigation/types';

const REJECTION_MESSAGES: Record<
  'not_found' | 'bad_password' | 'suspended' | 'pending' | 'rejected' | 'locked',
  string
> = {
  not_found: 'No account found for that email.',
  bad_password: 'Incorrect password.',
  suspended: 'This account has been suspended. Contact a Super Admin to reactivate.',
  pending: 'Your registration is still awaiting Admin approval.',
  rejected: 'Your registration request was rejected. Contact an Admin if this seems wrong.',
  locked: 'Too many failed attempts. Please try again in 15 minutes.',
};

const SignInScreen = ({ navigation }: AuthStackScreenProps<'SignIn'>): JSX.Element => {
  const [email, setEmail] = useState('root@edupath.app');
  const [pwd, setPwd] = useState('Root!Pass123');
  const [showPwd, setShowPwd] = useState(false);
  const [keep, setKeep] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { signIn, sendPasswordResetEmail } = useAuth();

  const onSubmit = async () => {
    setError(null);
    setResetSent(false);
    setSubmitting(true);
    try {
      const r = await signIn(email.trim(), pwd);
      if (!r.ok) setError(REJECTION_MESSAGES[r.reason]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const onForgot = async () => {
    if (!email.trim()) {
      setError('Enter your email above first, then tap Forgot.');
      return;
    }
    try {
      await sendPasswordResetEmail(email.trim());
    } catch {
      // Always show the same neutral message regardless of outcome — never
      // reveal whether an account exists.
    }
    setError(null);
    setResetSent(true);
  };

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.darkTop}>
        <View style={styles.topRow}>
          <IconButton name="arrow-left" color={colors.white} onPress={() => navigation.goBack()} />
          <LogoLockup height={20} reversed />
        </View>
        <Eyebrow dark>Sign in</Eyebrow>
        <Text style={styles.heading}>
          Welcome back. {'\n'}
          <Text style={styles.headingAccent}>Pick up where you left off.</Text>
        </Text>
        <Text style={styles.headingSub}>Enter your credentials to continue.</Text>
      </View>

      <ScrollView style={styles.formScroll} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Email address</Text>
        <View style={styles.inputWrap}>
          <Icon name="mail" size={16} color={colors.muted} />
          <TextInput
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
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
            placeholderTextColor={colors.muted}
          />
          <Pressable onPress={() => setShowPwd((s) => !s)} hitSlop={8}>
            <Icon name={showPwd ? 'eye-off' : 'eye'} size={16} color={colors.muted} />
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Icon name="alert-triangle" size={14} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {resetSent ? (
          <View style={styles.infoBox}>
            <Icon name="mail-check" size={14} color={colors.info} />
            <Text style={styles.infoText}>
              If an account with that email exists, a password reset link has been sent.
            </Text>
          </View>
        ) : null}

        <View style={styles.optsRow}>
          <Pressable style={styles.keepRow} onPress={() => setKeep((k) => !k)}>
            <View style={[styles.checkbox, keep && styles.checkboxOn]}>
              {keep && <Icon name="check" size={12} strokeWidth={3} color={colors.primary} />}
            </View>
            <Text style={styles.keepText}>Keep me signed in</Text>
          </Pressable>
          <Pressable hitSlop={8} onPress={onForgot}>
            <Text style={styles.forgot}>Forgot?</Text>
          </Pressable>
        </View>

        <Button variant="primary" size="lg" block iconAfter="arrow-right" onPress={onSubmit} disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            New here?{' '}
            <Text style={styles.footerLink} onPress={() => navigation.navigate('Register')}>
              Create an account
            </Text>
          </Text>
        </View>

        <View style={styles.hint}>
          <Text style={styles.hintTitle}>Demo accounts</Text>
          <Text style={styles.hintLine}>root@edupath.app · Root!Pass123    (Super Admin)</Text>
          <Text style={styles.hintLine}>priya.admin@edupath.app · Admin!Pass123    (Admin)</Text>
          <Text style={styles.hintLine}>anjali.silva@futurecx.com · Learner!Pass1   (Learner)</Text>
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
    marginBottom: 16,
  },
  input: { flex: 1, fontFamily: fontFamily.body, fontSize: 14, color: colors.primary, padding: 0 },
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
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.infoBg,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  infoText: { flex: 1, fontFamily: fontFamily.body, fontSize: 13, color: colors.info, fontWeight: '500' },
  optsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  keepRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  keepText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.bodyGreen, fontWeight: '500' },
  forgot: { fontFamily: fontFamily.body, fontSize: 13, color: colors.primary, fontWeight: '600' },
  footer: { alignItems: 'center', marginTop: 18 },
  footerText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.bodyGreen },
  footerLink: { color: colors.primary, fontWeight: '700' },
  hint: {
    marginTop: 28,
    padding: 14,
    borderRadius: radii.md,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.stroke2,
  },
  hintTitle: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '700',
    color: colors.bodyGreen,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  hintLine: { fontFamily: 'monospace', fontSize: 11.5, color: colors.muted, marginTop: 2 },
});

export default SignInScreen;
