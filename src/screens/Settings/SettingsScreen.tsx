import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, ListRow, SectionHeader, Switch } from '@components/index';
import { colors, radii } from '@constants/theme';
import type { AppStackScreenProps } from '@navigation/types';

const SettingsScreen = ({ navigation }: AppStackScreenProps<'Settings'>): JSX.Element => {
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(true);
  const [autoplay, setAutoplay] = useState(true);
  const [downloadsWifi, setDownloadsWifi] = useState(true);
  const [captions, setCaptions] = useState(true);
  const [dark, setDark] = useState(false);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Settings" back onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ paddingBottom: 32, paddingTop: 8 }} showsVerticalScrollIndicator={false}>
        <SectionHeader title="Account" />
        <View style={styles.group}>
          <ListRow icon="user" title="Personal information" sub="Name, email, address" />
          <ListRow icon="lock" title="Password & security" sub="Change password, 2-factor" />
          <ListRow icon="credit-card" title="Subscription" sub="Free tier · institutional" isLast />
        </View>

        <SectionHeader title="Notifications" />
        <View style={styles.group}>
          <ListRow icon="bell" title="Push notifications" sub="Approvals, new lessons, streaks" right={<Switch value={push} onChange={setPush} />} />
          <ListRow icon="mail" title="Email digest" sub="Weekly summary, every Monday" right={<Switch value={email} onChange={setEmail} />} />
          <ListRow icon="moon" title="Quiet hours" sub="10:00 PM – 7:00 AM" isLast />
        </View>

        <SectionHeader title="Playback" />
        <View style={styles.group}>
          <ListRow icon="play" title="Autoplay next lesson" right={<Switch value={autoplay} onChange={setAutoplay} />} />
          <ListRow icon="captions" title="Captions on by default" right={<Switch value={captions} onChange={setCaptions} />} />
          <ListRow icon="gauge" title="Default playback speed" sub="1.0×" />
          <ListRow icon="download" title="Download over Wi-Fi only" right={<Switch value={downloadsWifi} onChange={setDownloadsWifi} />} isLast />
        </View>

        <SectionHeader title="Appearance" />
        <View style={styles.group}>
          <ListRow icon={dark ? 'moon' : 'sun'} title="Dark mode" sub="Easier on the eyes after sunset" right={<Switch value={dark} onChange={setDark} />} />
          <ListRow icon="languages" title="Language" sub="English (UK)" isLast />
        </View>

        <SectionHeader title="Data" />
        <View style={styles.group}>
          <ListRow icon="hard-drive" title="Storage" sub="218 MB used · 4 lessons offline" />
          <ListRow icon="trash-2" title="Clear cache" sub="40 MB" isLast />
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
