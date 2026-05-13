import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { listPendingRegistrations, approveRegistration, rejectRegistration } from '@services/admin';
import { useAuth } from '@navigation/authContext';
import { formatDateTime, relativeTime } from '@utils/format';
import type { User } from '@models/user';

type Props = { onBack?: () => void };

const PendingRegistrationsScreen = ({ onBack }: Props): JSX.Element => {
  const { currentUser, signOut } = useAuth();
  const [version, setVersion] = useState(0);
  const data = useMemo(() => listPendingRegistrations({ page: 1, pageSize: 100 }), [version]);
  const bump = () => setVersion((v) => v + 1);

  const decide = (user: User, kind: 'approve' | 'reject') => {
    if (!currentUser) return;
    const fn = kind === 'approve' ? approveRegistration : rejectRegistration;
    Alert.alert(
      kind === 'approve' ? 'Approve registration?' : 'Reject registration?',
      kind === 'approve'
        ? `${user.name} (${user.email}) will be able to sign in immediately.`
        : `${user.name} (${user.email}) will not be allowed to access the system.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: kind === 'approve' ? 'Approve' : 'Reject',
          style: kind === 'reject' ? 'destructive' : 'default',
          onPress: () => {
            try {
              fn(currentUser.uid, user.uid);
              bump();
            } catch (e) {
              Alert.alert('Action failed', e instanceof Error ? e.message : 'Unknown error');
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar
        title="Pending registrations"
        back={!!onBack}
        onBack={onBack}
        right={!onBack ? <Button variant="ghost" size="sm" icon="log-out" onPress={signOut}>Sign out</Button> : undefined}
      />

      <FlatList
        data={data.items}
        keyExtractor={(u) => u.uid}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListHeaderComponent={
          <Text style={styles.count}>
            {data.total} request{data.total === 1 ? '' : 's'} awaiting review
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="inbox" size={32} color={colors.muted} />
            <Text style={styles.emptyText}>No pending registrations right now.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headRow}>
              <View style={styles.avatar}>
                <Icon name="user" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.email}>{item.email}</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Pending</Text>
              </View>
            </View>

            <View style={styles.kv}>
              <Text style={styles.kvLabel}>Submitted</Text>
              <Text style={styles.kvValue}>
                {formatDateTime(item.createdAt)} · {relativeTime(item.createdAt)}
              </Text>
            </View>

            <View style={styles.actions}>
              <Button variant="secondary" size="md" icon="x" onPress={() => decide(item, 'reject')} textStyle={{ color: colors.error }} style={styles.danger}>
                Reject
              </Button>
              <Button variant="primary" size="md" icon="check" onPress={() => decide(item, 'approve')} style={{ flex: 1 }}>
                Approve
              </Button>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  list: { padding: 16, paddingBottom: 32 },
  sep: { height: 10 },
  count: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 14,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontFamily: fontFamily.body, fontSize: 15, fontWeight: '700', color: colors.primary },
  email: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted, marginTop: 2 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: colors.warningBg,
  },
  pillText: { fontFamily: fontFamily.body, fontSize: 11, fontWeight: '700', color: colors.warning },
  kv: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, alignItems: 'center' },
  kvLabel: { fontFamily: fontFamily.body, fontSize: 11, color: colors.muted, letterSpacing: 0.4, textTransform: 'uppercase' },
  kvValue: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.primary, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  danger: { backgroundColor: colors.errorBg, borderColor: colors.errorBg },
  empty: { alignItems: 'center', paddingVertical: 80, gap: 12 },
  emptyText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted },
});

export default PendingRegistrationsScreen;
