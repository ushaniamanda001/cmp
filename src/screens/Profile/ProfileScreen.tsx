import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppBar,
  Avatar,
  Button,
  HeroDark,
  Icon,
  IconButton,
  ListRow,
  LogoMark,
  SectionHeader,
} from '@components/index';
import { CERTIFICATES, USER } from '@data/index';
import { colors, fontFamily, radii } from '@constants/theme';
import type { AppTabScreenProps } from '@navigation/types';
import { useAuth } from '@navigation/authContext';

const ProfileScreen = ({ navigation }: AppTabScreenProps<'Profile'>): JSX.Element => {
  const { signOut } = useAuth();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Profile" right={<IconButton name="settings" onPress={() => navigation.navigate('Settings')} />} />

      <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
          <HeroDark>
            <View style={{ alignItems: 'center' }}>
              <Avatar name={USER.name} size={68} />
              <Text style={styles.name}>{USER.name}</Text>
              <Text style={styles.email}>{USER.email}</Text>
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Icon name="map-pin" size={11} color="rgba(255,255,255,0.65)" />
                  <Text style={styles.metaText}>{USER.city}</Text>
                </View>
                <Text style={styles.metaText}>·</Text>
                <View style={styles.metaItem}>
                  <Icon name="calendar" size={11} color="rgba(255,255,255,0.65)" />
                  <Text style={styles.metaText}>{USER.joined}</Text>
                </View>
              </View>
              <Button variant="primary" size="sm" iconAfter="edit-2" style={{ marginTop: 14 }}>
                Edit profile
              </Button>
            </View>
          </HeroDark>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{USER.stats.enrolled}</Text>
            <Text style={styles.statLbl}>Enrolled</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{USER.stats.completed}</Text>
            <Text style={styles.statLbl}>Completed</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>
              {USER.stats.hours}
              <Text style={styles.statUnit}>h</Text>
            </Text>
            <Text style={styles.statLbl}>Watched</Text>
          </View>
        </View>

        <SectionHeader title="Activity" />
        <View style={styles.listGroup}>
          <ListRow
            icon="award"
            title="Certificates"
            sub={`${CERTIFICATES.length} earned`}
            onPress={() => navigation.navigate('Certificates')}
          />
          <ListRow icon="bookmark" title="Saved lessons" sub="14 saved" />
          <ListRow icon="history" title="Watch history" sub="Past 30 days" />
          <ListRow icon="message-square" title="Discussions" sub="3 active threads" isLast />
        </View>

        <SectionHeader title="Account" />
        <View style={styles.listGroup}>
          <ListRow icon="settings" title="Settings" onPress={() => navigation.navigate('Settings')} />
          <ListRow icon="life-buoy" title="Help & support" />
          <ListRow icon="file-text" title="Terms & privacy" />
          <ListRow icon="log-out" title="Sign out" onPress={signOut} danger isLast />
        </View>

        <View style={styles.footer}>
          <LogoMark size={24} />
          <Text style={styles.footerText}>EduPath · Course Management Portal</Text>
          <Text style={styles.footerText}>Version 1.0.0 · © Future CX Lanka</Text>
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
  name: {
    fontFamily: fontFamily.heading,
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    marginTop: 12,
  },
  email: {
    fontFamily: fontFamily.body,
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '500',
  },
  statsRow: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    gap: 8,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statNum: {
    fontFamily: fontFamily.heading,
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  statUnit: {
    fontSize: 13,
    color: colors.muted,
  },
  statLbl: {
    fontFamily: fontFamily.body,
    fontSize: 10.5,
    color: colors.muted,
    marginTop: 4,
    fontWeight: '500',
  },
  listGroup: {
    marginHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    overflow: 'hidden',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  footerText: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    marginTop: 4,
  },
});

export default ProfileScreen;
