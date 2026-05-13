import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import {
  getUser,
  suspendAdmin,
  reactivateAdmin,
  deleteAdmin,
  demoteFromSuperAdmin,
  roleLabel,
} from '@services/admin';
import { useAuth } from '@navigation/authContext';
import { formatDateTime, relativeTime } from '@utils/format';
import { userStatusLabel } from '@utils/userStatusLabel';
import type { SuperAdminStackScreenProps } from '@navigation/types';

const AdminDetailScreen = ({ route, navigation }: SuperAdminStackScreenProps<'AdminDetail'>): JSX.Element => {
  const { userId } = route.params;
  const { currentUser } = useAuth();
  const [version, setVersion] = useState(0);
  const user = useMemo(() => getUser(userId), [userId, version]);
  const bump = () => setVersion((v) => v + 1);

  if (!user) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <AppBar title="Account" back onBack={() => navigation.goBack()} />
        <View style={styles.missing}>
          <Icon name="user-x" size={28} color={colors.muted} />
          <Text style={styles.missingText}>This account no longer exists.</Text>
          <Button variant="secondary" size="md" onPress={() => navigation.goBack()}>
            Back to list
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const isSelf = user.uid === currentUser?.uid;
  const suspended = user.status === 'suspended';

  const safe = (fn: () => void) => {
    try {
      fn();
      bump();
    } catch (e) {
      Alert.alert('Action blocked', e instanceof Error ? e.message : 'Unknown error');
    }
  };

  const confirmSuspend = () =>
    Alert.alert(
      'Suspend account?',
      `Suspending ${user.name} immediately revokes their tokens and prevents login until reactivated.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Suspend', style: 'destructive', onPress: () => safe(() => suspendAdmin(currentUser!.uid, user.uid)) },
      ],
    );

  const confirmDelete = () =>
    Alert.alert(
      'Delete account permanently?',
      `${user.name} will be removed. Any content they authored will be anonymised per the retention policy. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            safe(() => {
              deleteAdmin(currentUser!.uid, user.uid);
              navigation.goBack();
            }),
        },
      ],
    );

  const confirmDemote = () =>
    Alert.alert(
      'Demote from Super Admin?',
      `${user.name} will become a regular Admin. The system requires at least one active Super Admin.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Demote', style: 'destructive', onPress: () => safe(() => demoteFromSuperAdmin(currentUser!.uid, user.uid)) },
      ],
    );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Account" back onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <View style={styles.headRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.email}>{user.email}</Text>
            </View>
            <View style={[styles.pill, suspended ? styles.pillSuspended : styles.pillActive]}>
              <Text style={[styles.pillText, suspended ? { color: colors.error } : { color: colors.successDeep }]}>
                {userStatusLabel(user.status)}
              </Text>
            </View>
          </View>

          <View style={styles.kv}>
            <KV label="Role" value={roleLabel(user.role)} />
            <KV label="Created" value={formatDateTime(user.createdAt)} />
            <KV label="Last login" value={user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'never'} />
            <KV label="Last login (relative)" value={relativeTime(user.lastLoginAt)} />
            <KV label="UID" value={user.uid} mono />
          </View>
        </View>

        {isSelf ? (
          <View style={styles.note}>
            <Icon name="info" size={14} color={colors.info} />
            <Text style={styles.noteText}>This is your own account. Destructive actions are blocked.</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          {suspended ? (
            <Button variant="primary" size="lg" block icon="play" onPress={() => safe(() => reactivateAdmin(currentUser!.uid, user.uid))}>
              Reactivate
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="lg"
              block
              icon="pause"
              onPress={confirmSuspend}
              disabled={isSelf}
              textStyle={{ color: colors.error }}
              style={styles.danger}
            >
              Suspend account
            </Button>
          )}

          {user.role === 'super_admin' && !isSelf ? (
            <Button variant="secondary" size="lg" block icon="shield-off" onPress={confirmDemote}>
              Demote to Admin
            </Button>
          ) : null}

          <Button
            variant="secondary"
            size="lg"
            block
            icon="trash-2"
            onPress={confirmDelete}
            disabled={isSelf}
            textStyle={{ color: colors.error }}
            style={styles.danger}
          >
            Delete permanently
          </Button>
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
  },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  name: { fontFamily: fontFamily.heading, fontSize: 18, fontWeight: '700', color: colors.primary },
  email: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted, marginTop: 2 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.full },
  pillActive: { backgroundColor: colors.successBg },
  pillSuspended: { backgroundColor: colors.errorBg },
  pillText: { fontFamily: fontFamily.body, fontSize: 11, fontWeight: '700' },
  kv: { gap: 10 },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  kvLabel: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted },
  kvValue: { fontFamily: fontFamily.body, fontSize: 13, color: colors.primary, fontWeight: '500', textAlign: 'right', flexShrink: 1 },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.infoBg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
  },
  noteText: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.info, flex: 1 },
  actions: { gap: 10 },
  missing: { padding: 32, alignItems: 'center', gap: 12 },
  missingText: { fontFamily: fontFamily.body, fontSize: 14, color: colors.muted },
  danger: { borderColor: colors.errorBg, backgroundColor: colors.errorBg },
});

export default AdminDetailScreen;
