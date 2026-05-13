import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { AppBar, Chip, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { getAuditLog } from '@services/admin';
import { formatDateTime } from '@utils/format';
import type { AuditAction, AuditEvent } from '@models/audit';
import type { SuperAdminStackScreenProps } from '@navigation/types';

const ACTIONS: { value: AuditAction | 'all'; label: string }[] = [
  { value: 'all', label: 'All actions' },
  { value: 'admin.create', label: 'Created' },
  { value: 'admin.suspend', label: 'Suspended' },
  { value: 'admin.reactivate', label: 'Reactivated' },
  { value: 'admin.delete', label: 'Deleted' },
  { value: 'admin.promote', label: 'Promoted' },
  { value: 'admin.demote', label: 'Demoted' },
  { value: 'auth.login', label: 'Login' },
  { value: 'auth.login_rejected', label: 'Login rejected' },
  { value: 'auth.password_changed', label: 'Password changed' },
  { value: 'registration.submit', label: 'Registration submitted' },
  { value: 'registration.approve', label: 'Registration approved' },
  { value: 'registration.reject', label: 'Registration rejected' },
];

const PAGE_SIZE = 50;

const AuditLogScreen = ({ navigation }: SuperAdminStackScreenProps<'AuditLog'>): JSX.Element => {
  const [actorQuery, setActorQuery] = useState('');
  const [action, setAction] = useState<AuditAction | 'all'>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  // Re-pulled from the in-memory store on every focus so new events recorded
  // by other screens (suspend, register, login, etc.) show up when the user
  // navigates back here.
  const [tick, setTick] = useState(0);
  useFocusEffect(useCallback(() => setTick((n) => n + 1), []));

  const result = useMemo(() => {
    const filter: { actorId?: string; action?: AuditAction; from?: string; to?: string } = {};
    if (action !== 'all') filter.action = action;
    if (from) filter.from = from;
    if (to) filter.to = to;
    const page = getAuditLog(filter, { page: 1, pageSize: PAGE_SIZE });
    const q = actorQuery.trim().toLowerCase();
    if (!q) return page;
    return {
      ...page,
      items: page.items.filter(
        (e) => e.actorEmail.toLowerCase().includes(q) || e.actorId.toLowerCase().includes(q),
      ),
    };
    // tick is in deps so the memo refires on screen focus
  }, [actorQuery, action, from, to, tick]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar title="Audit log" back onBack={() => navigation.goBack()} />

      <View style={styles.filters}>
        <Text style={styles.filterLabel}>Filter by actor</Text>
        <View style={styles.inputWrap}>
          <Icon name="search" size={16} color={colors.muted} />
          <TextInput
            value={actorQuery}
            onChangeText={setActorQuery}
            placeholder="Email or account ID"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            style={styles.input}
          />
          {actorQuery ? (
            <Pressable onPress={() => setActorQuery('')} hitSlop={6}>
              <Icon name="x" size={14} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        <Text style={styles.filterLabel}>Action type</Text>
        <FlatList
          horizontal
          data={ACTIONS}
          keyExtractor={(a) => a.value}
          contentContainerStyle={{ gap: 6, paddingVertical: 2 }}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <Chip label={item.label} active={action === item.value} onPress={() => setAction(item.value)} />
          )}
        />

        <View style={styles.dateRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.filterLabel}>From</Text>
            <View style={styles.inputWrap}>
              <Icon name="calendar" size={14} color={colors.muted} />
              <TextInput
                value={from}
                onChangeText={setFrom}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.filterLabel}>To</Text>
            <View style={styles.inputWrap}>
              <Icon name="calendar" size={14} color={colors.muted} />
              <TextInput
                value={to}
                onChangeText={setTo}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          </View>
        </View>
      </View>

      <FlatList
        data={result.items}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => <EventRow event={item} />}
        ListHeaderComponent={
          <Text style={styles.count}>
            {result.items.length} event{result.items.length === 1 ? '' : 's'}
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="scroll-text" size={28} color={colors.muted} />
            <Text style={styles.emptyText}>No audit events match these filters.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const actionMeta: Record<AuditAction, { icon: string; tone: 'success' | 'warning' | 'error' | 'info' }> = {
  'admin.create': { icon: 'user-plus', tone: 'success' },
  'admin.suspend': { icon: 'pause-circle', tone: 'warning' },
  'admin.reactivate': { icon: 'play-circle', tone: 'success' },
  'admin.delete': { icon: 'trash-2', tone: 'error' },
  'admin.promote': { icon: 'shield-check', tone: 'success' },
  'admin.demote': { icon: 'shield-off', tone: 'warning' },
  'auth.login': { icon: 'log-in', tone: 'info' },
  'auth.login_rejected': { icon: 'shield-alert', tone: 'error' },
  'auth.password_changed': { icon: 'key', tone: 'info' },
  'profile.updated': { icon: 'user-cog', tone: 'info' },
  'registration.submit': { icon: 'user-plus', tone: 'info' },
  'registration.approve': { icon: 'check-circle', tone: 'success' },
  'registration.reject': { icon: 'x-circle', tone: 'error' },
};

const toneBg: Record<'success' | 'warning' | 'error' | 'info', string> = {
  success: colors.successBg,
  warning: colors.warningBg,
  error: colors.errorBg,
  info: colors.infoBg,
};

const toneFg: Record<'success' | 'warning' | 'error' | 'info', string> = {
  success: colors.successDeep,
  warning: colors.warning,
  error: colors.error,
  info: colors.info,
};

const EventRow = ({ event }: { event: AuditEvent }) => {
  const meta = actionMeta[event.action];
  return (
    <View style={styles.row}>
      <View style={[styles.iconWrap, { backgroundColor: toneBg[meta.tone] }]}>
        <Icon name={meta.icon} size={16} color={toneFg[meta.tone]} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.action}>{event.action}</Text>
        <Text style={styles.who}>
          <Text style={styles.whoStrong}>{event.actorEmail}</Text>
          {event.targetEmail ? <> → <Text style={styles.whoStrong}>{event.targetEmail}</Text></> : null}
        </Text>
        {event.detail ? <Text style={styles.detail}>{event.detail}</Text> : null}
      </View>
      <Text style={styles.at}>{formatDateTime(event.at)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  filters: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke,
  },
  filterLabel: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '600',
    color: colors.bodyGreen,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginTop: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.primary,
    padding: 0,
  },
  dateRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  list: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 24 },
  count: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  sep: { height: 8 },
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: { fontFamily: fontFamily.body, fontSize: 13, fontWeight: '700', color: colors.primary },
  who: { fontFamily: fontFamily.body, fontSize: 12, color: colors.bodyGreen, marginTop: 2 },
  whoStrong: { fontWeight: '600', color: colors.primary },
  detail: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.muted, marginTop: 4 },
  at: { fontFamily: fontFamily.body, fontSize: 10.5, color: colors.muted, marginLeft: 8, maxWidth: 110, textAlign: 'right' },
  empty: { alignItems: 'center', paddingVertical: 64, gap: 10 },
  emptyText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted },
});

export default AuditLogScreen;
