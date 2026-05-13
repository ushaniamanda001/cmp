import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { AppBar, Avatar, Button, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { useAuth } from '@navigation/authContext';
import { apiErrorMessage, fieldErrorsLine } from '@utils/apiErrorMessages';
import type { AppStackScreenProps } from '@navigation/types';

const EditProfileScreen = ({ navigation }: AppStackScreenProps<'EditProfile'>): JSX.Element => {
  const { currentUser, updateProfile } = useAuth();
  const [firstName, setFirstName] = useState(currentUser?.firstName ?? '');
  const [lastName, setLastName] = useState(currentUser?.lastName ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(currentUser?.profilePhotoUrl ?? null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const dirty =
    firstName !== (currentUser?.firstName ?? '') ||
    lastName !== (currentUser?.lastName ?? '') ||
    email !== (currentUser?.email ?? '') ||
    profilePhotoUrl !== (currentUser?.profilePhotoUrl ?? null);

  const submit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await updateProfile({ firstName, lastName, email, profilePhotoUrl });
      navigation.goBack();
    } catch (e) {
      const inline = fieldErrorsLine(e);
      setError(inline ?? apiErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission needed',
        'EduPath needs access to your photos to set a profile picture. Enable it in Settings.',
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setProfilePhotoUrl(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission needed',
        'EduPath needs camera access to take a profile picture. Enable it in Settings.',
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setProfilePhotoUrl(result.assets[0].uri);
    }
  };

  const changeAvatar = () => {
    const buttons: { text: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }[] = [
      { text: 'Take photo', onPress: takePhoto },
      { text: 'Choose from library', onPress: pickFromLibrary },
    ];
    if (profilePhotoUrl) {
      buttons.push({ text: 'Remove photo', style: 'destructive', onPress: () => setProfilePhotoUrl(null) });
    }
    buttons.push({ text: 'Cancel', style: 'cancel' });
    Alert.alert('Profile picture', 'Choose a source', buttons);
  };

  const previewName = `${firstName} ${lastName}`.trim() || currentUser?.name || '—';

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Edit profile" back onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={styles.avatarBlock}>
            <Pressable onPress={changeAvatar} accessibilityRole="button" accessibilityLabel="Change profile picture">
              <View>
                <Avatar name={previewName} size={88} src={profilePhotoUrl ?? undefined} />
                <View style={styles.cameraBadge}>
                  <Icon name="camera" size={14} color={colors.white} />
                </View>
              </View>
            </Pressable>
            <Pressable onPress={changeAvatar} hitSlop={8}>
              <Text style={styles.changeLink}>{profilePhotoUrl ? 'Change photo' : 'Add photo'}</Text>
            </Pressable>
            <Text style={styles.previewName}>{previewName}</Text>
            <Text style={styles.previewSub}>Tap your avatar to take or choose a photo.</Text>
          </View>

          <Text style={styles.label}>First name</Text>
          <View style={styles.inputWrap}>
            <Icon name="user" size={16} color={colors.muted} />
            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              style={styles.input}
              placeholder="First name"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
            />
          </View>

          <Text style={styles.label}>Last name</Text>
          <View style={styles.inputWrap}>
            <Icon name="user" size={16} color={colors.muted} />
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              style={styles.input}
              placeholder="Last name"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
            />
          </View>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrap}>
            <Icon name="mail" size={16} color={colors.muted} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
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
            iconAfter="check"
            onPress={submit}
            disabled={!dirty || submitting}
            style={{ marginTop: 18 }}
          >
            {submitting ? 'Saving…' : 'Save changes'}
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
  body: { padding: 20, paddingBottom: 40 },
  avatarBlock: { alignItems: 'center', paddingVertical: 12, gap: 6, marginBottom: 8 },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.pageBg,
  },
  changeLink: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 6,
  },
  previewName: {
    fontFamily: fontFamily.heading,
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 4,
  },
  previewSub: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.bodyGreen,
    marginBottom: 6,
    marginTop: 12,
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
    marginTop: 14,
  },
  errorText: { flex: 1, fontFamily: fontFamily.body, fontSize: 13, color: colors.error, fontWeight: '500' },
});

export default EditProfileScreen;
