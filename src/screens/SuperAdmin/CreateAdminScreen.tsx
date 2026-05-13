import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { createAdmin } from '@services/admin';
import { useAuth } from '@navigation/authContext';
import type { SuperAdminStackScreenProps } from '@navigation/types';

const CreateAdminScreen = ({ navigation }: SuperAdminStackScreenProps<'CreateAdmin'>): JSX.Element => {
  const { currentUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = () => {
    if (!currentUser) return;
    setError(null);
    setSubmitting(true);
    try {
      // Derive a display name from the email local-part so the in-memory
      // store still has something readable; the field was removed from the UI.
      const local = (email.split('@')[0] || '').trim();
      const derivedName =
        local
          .split(/[._-]+/)
          .filter(Boolean)
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
          .join(' ') || 'Admin';
      const u = createAdmin(currentUser.uid, { name: derivedName, email, password });
      Alert.alert(
        'Admin created',
        `${u.email} is active immediately and must change the password on first login.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="New admin account" back onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>
          The new account is active immediately. The Admin will be prompted to change the initial password on first
          login.
        </Text>

        <Field
          label="Email address"
          icon="mail"
          value={email}
          onChangeText={setEmail}
          placeholder="jane@edupath.app"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Field
          label="Initial password"
          icon="key"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 8 characters"
          autoCapitalize="none"
          secureTextEntry
        />

        {error ? (
          <View style={styles.errorBox}>
            <Icon name="alert-triangle" size={14} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Button variant="primary" size="lg" block iconAfter="arrow-right" onPress={submit} disabled={submitting}>
          {submitting ? 'Creating…' : 'Create admin'}
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
};

type FieldProps = {
  label: string;
  icon: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  autoCapitalize?: 'none' | 'words' | 'sentences' | 'characters';
  keyboardType?: 'default' | 'email-address';
  secureTextEntry?: boolean;
};

const Field = ({ label, icon, value, onChangeText, placeholder, autoCapitalize, keyboardType, secureTextEntry }: FieldProps) => (
  <View style={{ marginBottom: 16 }}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputWrap}>
      <Icon name={icon} size={16} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        style={styles.input}
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  form: { padding: 20, paddingTop: 8 },
  intro: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
    lineHeight: 19,
    marginBottom: 20,
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.bodyGreen,
    marginBottom: 6,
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
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.error,
    fontWeight: '500',
  },
});

export default CreateAdminScreen;
