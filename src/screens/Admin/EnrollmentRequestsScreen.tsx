import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Icon } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import { listEnrollments, decideEnrollment } from '@services/admin';
import { useAuth } from '@navigation/authContext';
import { formatDateTime, relativeTime } from '@utils/format';
import type { EnrollmentRequest } from '@models/enrollment';
import type { AdminStackScreenProps } from '@navigation/types';

const EnrollmentRequestsScreen = ({ navigation }: AdminStackScreenProps<'EnrollmentRequests'>): JSX.Element => {
  const { currentUser } = useAuth();
  const [version, setVersion] = useState(0);
  const data = useMemo(() => listEnrollments({ status: 'pending', page: 1, pageSize: 100 }), [version]);

  const decide = (req: EnrollmentRequest, decision: 'approve' | 'reject') => {
    if (!currentUser) return;
    Alert.alert(
      decision === 'approve' ? 'Approve enrolment?' : 'Reject enrolment?',
      decision === 'approve'
        ? `${req.learnerName} will gain access to "${req.courseTitle}".`
        : `${req.learnerName}'s request for "${req.courseTitle}" will be closed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: decision === 'approve' ? 'Approve' : 'Reject',
          style: decision === 'reject' ? 'destructive' : 'default',
          onPress: () => {
            try {
              decideEnrollment(currentUser.uid, req.id, decision);
              setVersion((v) => v + 1);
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
      <AppBar title="Enrolment requests" back onBack={() => navigation.goBack()} />
      <FlatList
        data={data.items}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListHeaderComponent={
          <Text style={styles.count}>
            {data.total} pending request{data.total === 1 ? '' : 's'}
          </Text>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="inbox" size={28} color={colors.muted} />
            <Text style={styles.emptyText}>No pending enrolment requests.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.head}>
              <View style={styles.avatar}>
                <Icon name="user" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.learnerName}</Text>
                <Text style={styles.email}>{item.learnerEmail}</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Pending</Text>
              </View>
            </View>
            <Text style={styles.course}>{item.courseTitle}</Text>
            <Text style={styles.meta}>
              Submitted {formatDateTime(item.requestedAt)} · {relativeTime(item.requestedAt)}
            </Text>
            <View style={styles.actions}>
              <Button
                variant="secondary"
                size="md"
                icon="x"
                onPress={() => decide(item, 'reject')}
                textStyle={{ color: colors.error }}
                style={styles.danger}
              >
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
  count: { fontFamily: fontFamily.body, fontSize: 11, color: colors.muted, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 10 },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.stroke, padding: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.lightGray, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: fontFamily.body, fontSize: 15, fontWeight: '700', color: colors.primary },
  email: { fontFamily: fontFamily.body, fontSize: 12, color: colors.muted, marginTop: 2 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.full, backgroundColor: colors.warningBg },
  pillText: { fontFamily: fontFamily.body, fontSize: 11, fontWeight: '700', color: colors.warning },
  course: { fontFamily: fontFamily.body, fontSize: 14, fontWeight: '600', color: colors.primary, marginTop: 12 },
  meta: { fontFamily: fontFamily.body, fontSize: 11.5, color: colors.muted, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  danger: { backgroundColor: colors.errorBg, borderColor: colors.errorBg },
  empty: { alignItems: 'center', paddingVertical: 80, gap: 12 },
  emptyText: { fontFamily: fontFamily.body, fontSize: 13, color: colors.muted },
});

export default EnrollmentRequestsScreen;
