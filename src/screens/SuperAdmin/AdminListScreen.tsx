import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Chip, Icon, IconButton } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { listAdmins, listPendingRegistrations, roleLabel } from '@services/admin';
import { formatDate, relativeTime } from '@utils/format';
import { useAuth } from '@navigation/authContext';
import type { User } from '@models/user';
import type { SuperAdminStackScreenProps } from '@navigation/types';

const PAGE_SIZE = 10;
type Filter = 'all' | 'approved' | 'suspended';

const AdminListScreen = ({ navigation }: SuperAdminStackScreenProps<'AdminList'>): JSX.Element => {
  const { currentUser, signOut } = useAuth();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<Filter>('all');
  const [version, setVersion] = useState(0);

  const data = useMemo(
    () => listAdmins({ page, pageSize: PAGE_SIZE, status: filter }),
    [page, filter, version],
  );
  const pendingCount = useMemo(() => listPendingRegistrations({ page: 1, pageSize: 1 }).total, [version]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const onChangeFilter = (next: Filter) => {
    setFilter(next);
    setPage(1);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar
        title="Admin accounts"
        right={
          <>
            <IconButton name="layout-dashboard" onPress={() => navigation.navigate('CoursesList')} />
            <IconButton name="scroll-text" onPress={() => navigation.navigate('AuditLog')} />
            <IconButton name="log-out" onPress={signOut} />
          </>
        }
      />

      {pendingCount > 0 ? (
        <Pressable style={styles.banner} onPress={() => navigation.navigate('PendingRegistrations')}>
          <View style={styles.bannerIcon}>
            <Icon name="user-check" size={16} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>
              {pendingCount} new registration{pendingCount === 1 ? '' : 's'} awaiting approval
            </Text>
            <Text style={styles.bannerSub}>Tap to review</Text>
          </View>
          <Icon name="chevron-right" size={18} color={colors.muted} />
        </Pressable>
      ) : null}

      <View style={styles.toolbar}>
        <View style={styles.filterRow}>
          {(['all', 'approved', 'suspended'] as Filter[]).map((f) => (
            <Chip key={f} label={f === 'all' ? 'All' : f === 'approved' ? 'Active' : 'Suspended'} active={filter === f} onPress={() => onChangeFilter(f)} />
          ))}
        </View>
        <Button variant="primary" size="sm" icon="user-plus" onPress={() => navigation.navigate('CreateAdmin')}>
          New admin
        </Button>
      </View>

      <FlatList
        data={data.items}
        keyExtractor={(u) => u.uid}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => (
          <AdminRow
            user={item}
            self={item.uid === currentUser?.uid}
            onPress={() => navigation.navigate('AdminDetail', { userId: item.uid })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="users" size={28} color={colors.muted} />
            <Text style={styles.emptyText}>No admin accounts match this filter.</Text>
          </View>
        }
        ListFooterComponent={
          data.totalPages > 1 ? (
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              onPrev={() => setPage((p) => Math.max(1, p - 1))}
              onNext={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            />
          ) : null
        }
        onRefresh={refresh}
        refreshing={false}
      />
    </SafeAreaView>
  );
};

const AdminRow = ({ user, self, onPress }: { user: User; self: boolean; onPress: () => void }) => {
  const suspended = user.status === 'suspended';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.rowHead}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>
            {user.name}
            {self ? <Text style={styles.you}>  (you)</Text> : null}
          </Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
        <View style={[styles.statusPill, suspended ? styles.pillSuspended : styles.pillActive]}>
          <Text style={[styles.statusText, suspended ? { color: colors.error } : { color: colors.successDeep }]}>
            {suspended ? 'Suspended' : 'Active'}
          </Text>
        </View>
      </View>
      <View style={styles.metaRow}>
        <Meta label="Role" value={roleLabel(user.role)} />
        <Meta label="Last login" value={relativeTime(user.lastLoginAt)} />
        <Meta label="Created" value={formatDate(user.createdAt)} />
      </View>
    </Pressable>
  );
};

const Meta = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flex: 1 }}>
    <Text style={styles.metaLabel}>{label}</Text>
    <Text style={styles.metaValue}>{value}</Text>
  </View>
);

const Pagination = ({
  page,
  totalPages,
  total,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) => (
  <View style={styles.pagi}>
    <Text style={styles.pagiText}>
      Page {page} of {totalPages} · {total} accounts
    </Text>
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Button variant="secondary" size="sm" icon="arrow-left" onPress={onPrev} disabled={page <= 1}>
        Prev
      </Button>
      <Button variant="secondary" size="sm" iconAfter="arrow-right" onPress={onNext} disabled={page >= totalPages}>
        Next
      </Button>
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 12,
  },
  filterRow: { flexDirection: 'row', gap: 6, flexShrink: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  sep: { height: 10 },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 14,
  },
  rowPressed: { backgroundColor: colors.surface2 },
  rowHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  name: { fontFamily: fontFamily.body, fontSize: 15, fontWeight: '700', color: colors.primary },
  you: { fontWeight: '500', color: colors.muted },
  email: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted, marginTop: 2 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.full },
  pillActive: { backgroundColor: colors.successBg },
  pillSuspended: { backgroundColor: colors.errorBg },
  statusText: { fontFamily: fontFamily.body, fontSize: 11, fontWeight: '700' },
  metaRow: { flexDirection: 'row', marginTop: 12, gap: 8 },
  metaLabel: { fontFamily: fontFamily.body, fontSize: 10, color: colors.muted, letterSpacing: 0.4, textTransform: 'uppercase' },
  metaValue: { fontFamily: fontFamily.body, fontSize: 12.5, color: colors.primary, marginTop: 2, fontWeight: '500' },
  empty: { alignItems: 'center', paddingVertical: 64, gap: 10 },
  emptyText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted },
  pagi: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pagiText: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted, flexShrink: 1 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.accent,
  },
  bannerIcon: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: 'rgba(21,42,36,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: { fontFamily: fontFamily.body, fontSize: 13, fontWeight: '700', color: colors.primary },
  bannerSub: { fontFamily: fontFamily.body, fontSize: 11, color: colors.primary, opacity: 0.65, marginTop: 1 },
});

export default AdminListScreen;
