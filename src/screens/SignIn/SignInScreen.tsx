import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Eyebrow, Icon, IconButton, LogoLockup } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { useAuth } from '@navigation/authContext';
import type { AuthStackScreenProps } from '@navigation/types';

const SignInScreen = ({ navigation }: AuthStackScreenProps<'SignIn'>): JSX.Element => {
  const [email, setEmail] = useState('anjali.silva@futurecx.com');
  const [pwd, setPwd] = useState('•••••••••');
  const [showPwd, setShowPwd] = useState(false);
  const [keep, setKeep] = useState(true);
  const { signIn } = useAuth();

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
        <Text style={styles.headingSub}>Enter your credentials to continue your learning.</Text>
      </View>

      <ScrollView style={styles.formScroll} contentContainerStyle={styles.form}>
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

        <View style={styles.optsRow}>
          <Pressable style={styles.keepRow} onPress={() => setKeep((k) => !k)}>
            <View style={[styles.checkbox, keep && styles.checkboxOn]}>
              {keep && <Icon name="check" size={12} strokeWidth={3} color={colors.primary} />}
            </View>
            <Text style={styles.keepText}>Keep me signed in</Text>
          </Pressable>
          <Pressable hitSlop={8}>
            <Text style={styles.forgot}>Forgot?</Text>
          </Pressable>
        </View>

        <Button variant="primary" size="lg" block iconAfter="arrow-right" onPress={signIn}>
          Sign in
        </Button>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerLabel}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        <Button variant="secondary" size="lg" block icon="chrome" onPress={signIn}>
          Continue with Google
        </Button>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            New here?{' '}
            <Text style={styles.footerLink} onPress={signIn}>
              Create an account
            </Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  darkTop: {
    backgroundColor: colors.primary,
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 28,
  },
  heading: {
    fontFamily: fontFamily.heading,
    fontSize: 26,
    fontWeight: '700',
    color: colors.white,
    marginTop: 12,
    lineHeight: 30,
  },
  headingAccent: {
    color: colors.accent,
  },
  headingSub: {
    color: 'rgba(255,255,255,0.65)',
    marginTop: 8,
    fontFamily: fontFamily.body,
    fontSize: 14,
  },
  formScroll: {
    flex: 1,
  },
  form: {
    padding: 24,
    paddingTop: 24,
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
    marginBottom: 16,
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: colors.primary,
    padding: 0,
  },
  optsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  keepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  keepText: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
    fontWeight: '500',
  },
  forgot: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.stroke,
  },
  dividerLabel: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted,
    letterSpacing: 0.5,
  },
  footer: {
    alignItems: 'center',
    marginTop: 28,
  },
  footerText: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
  },
  footerLink: {
    color: colors.primary,
    fontWeight: '700',
  },
});

export default SignInScreen;
