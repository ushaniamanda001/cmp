import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { useAuth } from '@navigation/authContext';
import { checkPasswordPolicy, passwordPolicyHint } from '@utils/passwordPolicy';
import { apiErrorMessage, fieldErrorsLine } from '@utils/apiErrorMessages';
import type { AppStackScreenProps } from '@navigation/types';

const ChangePasswordScreen = ({ navigation }: AppStackScreenProps<'ChangePassword'>): JSX.Element => {
  const { currentUser, changePassword } = useAuth();
  const [pwd, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setError(null);
    const policy = checkPasswordPolicy(pwd);
    if (!policy.ok) {
      setError('Password must include ' + policy.reasons.join(', '));
      return;
    }
    if (pwd !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await changePassword(pwd);
      navigation.goBack();
    } catch (e) {
      const inline = fieldErrorsLine(e);
      setError(inline ?? apiErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Password & security" back onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.who}>Signed in as {currentUser?.email}</Text>
          <Text style={styles.hint}>{passwordPolicyHint}</Text>

          <Text style={styles.label}>New password</Text>
          <View style={styles.inputWrap}>
            <Icon name="key" size={16} color={colors.muted} />
            <TextInput
              value={pwd}
              onChangeText={setPwd}
              style={styles.input}
              secureTextEntry
              placeholder="At least 10 characters"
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

          <Button
            variant="primary"
            size="lg"
            block
            iconAfter="arrow-right"
            onPress={submit}
            disabled={submitting || !pwd || !confirm}
            style={{ marginTop: 18 }}
          >
            {submitting ? 'Saving…' : 'Update password'}
          </Button>
          <Button variant="ghost" size="md" block onPress={() => navigation.goBack()}>
            Cancel
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  body: { padding: 24, paddingTop: 16, gap: 4 },
  who: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.bodyGreen,
    marginBottom: 6,
  },
  hint: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.muted,
    marginBottom: 16,
    lineHeight: 18,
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
