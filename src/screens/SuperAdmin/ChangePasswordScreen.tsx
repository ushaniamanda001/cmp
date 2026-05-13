import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Eyebrow, Icon, LogoLockup } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { useAuth } from '@navigation/authContext';

const ChangePasswordScreen = (): JSX.Element => {
  const { currentUser, changePassword, signOut } = useAuth();
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = () => {
    setError(null);
    if (pwd !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      changePassword(pwd);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not change password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.darkTop}>
        <LogoLockup height={20} reversed />
        <Eyebrow dark>First-time sign-in</Eyebrow>
        <Text style={styles.heading}>
          Choose a new password{'\n'}
          <Text style={styles.headingAccent}>before continuing.</Text>
        </Text>
        <Text style={styles.sub}>
          For security, the initial password issued by your administrator must be replaced on first login.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.who}>Signed in as {currentUser?.email}</Text>

        <Text style={styles.label}>New password</Text>
        <View style={styles.inputWrap}>
          <Icon name="key" size={16} color={colors.muted} />
          <TextInput
            value={pwd}
            onChangeText={setPwd}
            style={styles.input}
            secureTextEntry
            placeholder="At least 8 characters"
            placeholderTextColor={colors.muted}
          />
        </View>

        <Text style={styles.label}>Confirm new password</Text>
        <View style={styles.inputWrap}>
          <Icon name="key" size={16} color={colors.muted} />
          <TextInput
            value={confirm}
            onChangeText={setConfirm}
            style={styles.input}
            secureTextEntry
            placeholder="Re-enter password"
            placeholderTextColor={colors.muted}
          />
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Icon name="alert-triangle" size={14} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Button variant="primary" size="lg" block iconAfter="arrow-right" onPress={submit} disabled={submitting}>
          {submitting ? 'Saving…' : 'Update password'}
        </Button>

        <Button variant="ghost" size="md" block onPress={signOut}>
          Cancel and sign out
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  darkTop: {
    backgroundColor: colors.primary,
    paddingTop: 32,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heading: {
    fontFamily: fontFamily.heading,
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
    marginTop: 12,
    lineHeight: 30,
  },
  headingAccent: { color: colors.accent },
  sub: { color: 'rgba(255,255,255,0.65)', marginTop: 8, fontFamily: fontFamily.body, fontSize: 14, lineHeight: 20 },
  form: { padding: 24, paddingTop: 24, gap: 6 },
  who: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.bodyGreen,
    marginBottom: 16,
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.bodyGreen,
    marginBottom: 6,
    marginTop: 10,
  },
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
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: colors.primary,
    padding: 0,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.errorBg,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 12,
  },
  errorText: { flex: 1, fontFamily: fontFamily.body, fontSize: 13, color: colors.error, fontWeight: '500' },
});

export default ChangePasswordScreen;
