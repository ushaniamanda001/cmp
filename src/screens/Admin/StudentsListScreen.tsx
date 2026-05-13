import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Chip, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { listStudents } from '@services/admin';
import type { User, UserStatus } from '@models/user';
import type { AdminStackScreenProps } from '@navigation/types';
import { formatDate, relativeTime } from '@utils/format';
import { userStatusLabel } from '@utils/userStatusLabel';

const PAGE_SIZE = 20;
type StatusFilter = 'all' | UserStatus;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending_approval', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'suspended', label: 'Suspended' },
];

const STATUS_TONE: Record<UserStatus, { bg: string; fg: string }> = {
  approved:         { bg: colors.successBg, fg: colors.successDeep },
  pending_approval: { bg: colors.warningBg, fg: colors.warning },
  rejected:         { bg: colors.errorBg,   fg: colors.error },
  suspended:        { bg: colors.errorBg,   fg: colors.error },
};

const StudentsListScreen = ({ navigation }: AdminStackScreenProps<'StudentsList'>): JSX.Element => {
  const [status, setStatus] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);

  const data = useMemo(
    () => listStudents({ status, search, page, pageSize: PAGE_SIZE }),
    [status, search, page, version],
  );

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Students" back onBack={() => navigation.goBack()} />

      <View style={styles.toolbar}>
        <View style={styles.searchWrap}>
          <Icon name="search" size={16} color={colors.muted} />
          <TextInput
            value={search}
            onChangeText={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search by name or email"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            style={styles.searchInput}
          />
        </View>
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(f) => f.value}
          contentContainerStyle={{ gap: 6, paddingVertical: 4 }}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <Chip
              label={item.label}
              active={status === item.value}
              onPress={() => {
                setStatus(item.value);
                setPage(1);
              }}
            />
          )}
        />
      </View>

      <FlatList
        data={data.items}
        keyExtractor={(u) => u.uid}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListHeaderComponent={
          <Text style={styles.count}>
            {data.total} student{data.total === 1 ? '' : 's'}
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="users" size={28} color={colors.muted} />
            <Text style={styles.emptyText}>No students match these filters.</Text>
          </View>
        }
        renderItem={({ item }) => <Row user={item} onPress={() => navigation.navigate('StudentDetail', { userId: item.uid })} />}
        ListFooterComponent={
          data.totalPages > 1 ? (
            <View style={styles.pagi}>
              <Text style={styles.pagiText}>Page {data.page} of {data.totalPages}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable disabled={page <= 1} onPress={() => setPage((p) => Math.max(1, p - 1))}>
                  <Text style={[styles.pagiBtn, page <= 1 && styles.pagiBtnDis]}>Prev</Text>
                </Pressable>
                <Pressable disabled={page >= data.totalPages} onPress={() => setPage((p) => p + 1)}>
                  <Text style={[styles.pagiBtn, page >= data.totalPages && styles.pagiBtnDis]}>Next</Text>
                </Pressable>
              </View>
            </View>
          ) : null
        }
        onRefresh={() => setVersion((v) => v + 1)}
        refreshing={false}
      />
    </SafeAreaView>
  );
};

const Row = ({ user, onPress }: { user: User; onPress: () => void }) => {
  const tone = STATUS_TONE[user.status];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.avatar}>
        <Icon name="user" size={18} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.meta}>
          Created {formatDate(user.createdAt)} · Last login {relativeTime(user.lastLoginAt)}
        </Text>
      </View>
      <View style={[styles.pill, { backgroundColor: tone.bg }]}>
        <Text style={[styles.pillText, { color: tone.fg }]}>{userStatusLabel(user.status)}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  toolbar: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 4, gap: 8, borderBottomWidth: 1, borderBottomColor: colors.stroke2 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 42,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, fontFamily: fontFamily.body, fontSize: 13.5, color: colors.primary, padding: 0 },
  list: { padding: 16, paddingBottom: 24 },
  sep: { height: 8 },
  count: { fontFamily: fontFamily.body, fontSize: 11, color: colors.muted, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    padding: 12,
  },
  rowPressed: { backgroundColor: colors.surface2 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: fontFamily.body, fontSize: 14.5, fontWeight: '700', color: colors.primary },
  email: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted, marginTop: 1 },
  meta: { fontFamily: fontFamily.body, fontSize: 11, color: colors.muted, marginTop: 4 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.full },
  pillText: { fontFamily: fontFamily.body, fontSize: 11, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 64, gap: 10 },
  emptyText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted },
  pagi: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 14, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.stroke, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pagiText: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted },
  pagiBtn: { fontFamily: fontFamily.body, fontSize: 13, fontWeight: '700', color: colors.primary, paddingHorizontal: 10, paddingVertical: 6 },
  pagiBtnDis: { color: colors.muted },
});

export default StudentsListScreen;
