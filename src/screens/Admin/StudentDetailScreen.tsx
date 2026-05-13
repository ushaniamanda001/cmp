import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { getUser, suspendStudent, reactivateStudent } from '@services/admin';
import { useAuth } from '@navigation/authContext';
import { formatDateTime, relativeTime } from '@utils/format';
import { userStatusLabel } from '@utils/userStatusLabel';
import type { AdminStackScreenProps } from '@navigation/types';

const StudentDetailScreen = ({ route, navigation }: AdminStackScreenProps<'StudentDetail'>): JSX.Element => {
  const { userId } = route.params;
  const { currentUser } = useAuth();
  const [version, setVersion] = useState(0);
  const user = useMemo(() => getUser(userId), [userId, version]);

  if (!user) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <AppBar title="Student" back onBack={() => navigation.goBack()} />
        <View style={styles.missing}>
          <Icon name="user-x" size={28} color={colors.muted} />
          <Text style={styles.missingText}>Account not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const safe = (fn: () => void) => {
    try {
      fn();
      setVersion((v) => v + 1);
    } catch (e) {
      Alert.alert('Action blocked', e instanceof Error ? e.message : 'Unknown error');
    }
  };

  const confirmSuspend = () =>
    Alert.alert(
      'Suspend student?',
      `${user.name} will lose access immediately. Suspension is reversible.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Suspend', style: 'destructive', onPress: () => safe(() => suspendStudent(currentUser!.uid, user.uid)) },
      ],
    );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Student" back onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <View style={styles.head}>
            <View style={styles.avatar}>
              <Icon name="user" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.email}>{user.email}</Text>
            </View>
          </View>

          <KV label="Status" value={userStatusLabel(user.status)} />
          <KV label="Created" value={formatDateTime(user.createdAt)} />
          <KV label="Last login" value={user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'never'} />
          <KV label="Relative" value={relativeTime(user.lastLoginAt)} />
          <KV label="UID" value={user.uid} mono />
        </View>

        <View style={styles.actions}>
          {user.status === 'suspended' ? (
            <Button variant="primary" size="lg" block icon="play" onPress={() => safe(() => reactivateStudent(currentUser!.uid, user.uid))}>
              Reactivate
            </Button>
          ) : user.status === 'approved' ? (
            <Button
              variant="secondary"
              size="lg"
              block
              icon="pause"
              onPress={confirmSuspend}
              textStyle={{ color: colors.error }}
              style={styles.danger}
            >
              Suspend student
            </Button>
          ) : (
            <View style={styles.note}>
              <Icon name="info" size={14} color={colors.info} />
              <Text style={styles.noteText}>
                {user.status === 'pending_approval'
                  ? 'Use the Pending registrations screen to approve or reject this account.'
                  : 'This account was rejected at registration.'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const KV = ({ label, value, mono }: { label: string; value: string; mono?: boolean }) => (
  <View style={styles.kvRow}>
    <Text style={styles.kvLabel}>{label}</Text>
    <Text style={[styles.kvValue, mono && { fontFamily: 'monospace', fontSize: 11.5 }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  body: { padding: 16, paddingBottom: 32, gap: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 16,
    gap: 10,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: fontFamily.heading, fontSize: 17, fontWeight: '700', color: colors.primary },
  email: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.muted, marginTop: 2 },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  kvLabel: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted },
  kvValue: { fontFamily: fontFamily.body, fontSize: 13, color: colors.primary, fontWeight: '500', flexShrink: 1, textAlign: 'right' },
  actions: { gap: 10 },
  danger: { backgroundColor: colors.errorBg, borderColor: colors.errorBg },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.infoBg, paddingHorizontal: 12, paddingVertical: 10, borderRadius: radii.md },
  noteText: { flex: 1, fontFamily: fontFamily.body, fontSize: 12.5, color: colors.info },
  missing: { padding: 32, alignItems: 'center', gap: 12 },
  missingText: { fontFamily: fontFamily.body, fontSize: 14, color: colors.muted },
});

export default StudentDetailScreen;
