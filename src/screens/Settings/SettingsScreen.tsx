import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, ListRow, SectionHeader, Switch } from '@components/index';
import { colors, radii } from '@constants/theme';
import type { AppStackScreenProps } from '@navigation/types';

const LANGUAGES = ['English (UK)', 'English (US)', 'Sinhala (සිංහල)', 'Spanish (Español)', 'French (Français)'];

const QUIET_HOURS = '10:00 PM – 7:00 AM';

const SettingsScreen = ({ navigation }: AppStackScreenProps<'Settings'>): JSX.Element => {
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(true);
  const [dark, setDark] = useState(false);
  const [langIdx, setLangIdx] = useState(0);
  const [cacheMb, setCacheMb] = useState(40);

  const cycleLanguage = () => setLangIdx((i) => (i + 1) % LANGUAGES.length);

  const openPersonalInfo = () => navigation.navigate('EditProfile');
  const openChangePassword = () => navigation.navigate('ChangePassword');

  const openSubscription = () =>
    Alert.alert(
      'Subscription',
      'You are on the institutional Free tier issued by Future CX. Upgrade options are managed by your administrator.',
      [{ text: 'OK' }],
    );

  const openQuietHours = () =>
    Alert.alert(
      'Quiet hours',
      `Notifications are silenced during ${QUIET_HOURS}. Quiet-hour scheduling will arrive in a later release.`,
      [{ text: 'OK' }],
    );

  const confirmClearCache = () => {
    if (cacheMb === 0) {
      Alert.alert('Cache already clear', 'Nothing to remove.');
      return;
    }
    Alert.alert(
      'Clear cache?',
      `This will remove ${cacheMb} MB of cached lessons and images. Your downloaded lessons will not be affected.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => setCacheMb(0),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Settings" back onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ paddingBottom: 32, paddingTop: 8 }} showsVerticalScrollIndicator={false}>
        <SectionHeader title="Account" />
        <View style={styles.group}>
          <ListRow icon="user" title="Personal information" sub="Name, email, address" onPress={openPersonalInfo} />
          <ListRow icon="lock" title="Password & security" sub="Change password" onPress={openChangePassword} />
          <ListRow icon="credit-card" title="Subscription" sub="Free tier · institutional" onPress={openSubscription} isLast />
        </View>

        <SectionHeader title="Notifications" />
        <View style={styles.group}>
          <ListRow
            icon="bell"
            title="Push notifications"
            sub="Approvals, new lessons, streaks"
            right={<Switch value={push} onChange={setPush} />}
          />
          <ListRow
            icon="mail"
            title="Email digest"
            sub="Weekly summary, every Monday"
            right={<Switch value={email} onChange={setEmail} />}
          />
          <ListRow icon="moon" title="Quiet hours" sub={QUIET_HOURS} onPress={openQuietHours} isLast />
        </View>

        <SectionHeader title="Appearance" />
        <View style={styles.group}>
          <ListRow
            icon={dark ? 'moon' : 'sun'}
            title="Dark mode"
            sub={dark ? 'On · preview' : 'Easier on the eyes after sunset'}
            right={<Switch value={dark} onChange={setDark} />}
          />
          <ListRow
            icon="languages"
            title="Language"
            sub={`${LANGUAGES[langIdx]}  (tap to change)`}
            onPress={cycleLanguage}
            isLast
          />
        </View>

        <SectionHeader title="Data" />
        <View style={styles.group}>
          <ListRow icon="trash-2" title="Clear cache" sub={`${cacheMb} MB`} onPress={confirmClearCache} danger isLast />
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
  group: {
    marginHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    overflow: 'hidden',
  },
});

export default SettingsScreen;
