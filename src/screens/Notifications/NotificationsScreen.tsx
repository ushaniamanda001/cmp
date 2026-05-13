import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Icon } from '@components/index';
import { NOTIFS } from '@data/index';
import { colors, fontFamily, radii } from '@constants/theme';
import type { Notification } from '@models/notification';

const TONE_BG: Record<Notification['tone'], string> = {
  success: colors.successBg,
  info: colors.infoBg,
  warning: colors.warningBg,
};
const TONE_FG: Record<Notification['tone'], string> = {
  success: colors.successDeep,
  info: colors.info,
  warning: colors.warning,
};

const isToday = (when: string): boolean => when.includes('min') || when.includes('h ago');

const NotificationsScreen = (): JSX.Element => {
  const [items, setItems] = useState<Notification[]>(NOTIFS);
  const today = items.filter((i) => isToday(i.when));
  const earlier = items.filter((i) => !isToday(i.when));
  const markAll = () => setItems(items.map((i) => ({ ...i, read: true })));

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppBar
        title="Inbox"
        right={
          <Button variant="ghost" size="sm" onPress={markAll}>
            Mark all read
          </Button>
        }
      />

      {items.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Icon name="inbox" size={28} color={colors.bodyGreen} />
          </View>
          <Text style={styles.emptyTitle}>All caught up</Text>
          <Text style={styles.emptyBody}>You'll see updates here when there's something new.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
          {today.length > 0 && (
            <>
              <Text style={styles.groupLbl}>TODAY</Text>
              {today.map((n) => (
                <NotificationRow key={n.id} n={n} />
              ))}
            </>
          )}
          {earlier.length > 0 && (
            <>
              <Text style={[styles.groupLbl, { marginTop: 16 }]}>EARLIER</Text>
              {earlier.map((n) => (
                <NotificationRow key={n.id} n={n} />
              ))}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const NotificationRow = ({ n }: { n: Notification }): JSX.Element => (
  <View style={[styles.row, !n.read && styles.unread]}>
    <View style={[styles.iconWrap, { backgroundColor: TONE_BG[n.tone] }]}>
      <Icon name={n.ico} size={16} color={TONE_FG[n.tone]} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.title}>{n.title}</Text>
      <Text style={styles.body}>{n.body}</Text>
      <Text style={styles.when}>{n.when}</Text>
    </View>
    {!n.read ? <View style={styles.dot} /> : null}
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  empty: {
    paddingVertical: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 17,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 6,
  },
  emptyBody: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
    textAlign: 'center',
  },
  groupLbl: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
    fontFamily: fontFamily.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
    letterSpacing: 0.4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke2,
  },
  unread: {
    backgroundColor: 'rgba(188,233,85,0.06)',
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    paddingLeft: 13,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    lineHeight: 17,
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.bodyGreen,
    marginTop: 3,
    lineHeight: 16,
  },
  when: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    marginTop: 6,
    fontWeight: '500',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
    marginTop: 6,
  },
});

export default NotificationsScreen;
