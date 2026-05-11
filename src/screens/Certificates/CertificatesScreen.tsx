import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar, Button, Eyebrow, HeroDark, Icon } from '@components/index';
import { CERTIFICATES } from '@data/index';
import { colors, fontFamily, radii } from '@constants/theme';
import type { AppStackScreenProps } from '@navigation/types';

const CertificatesScreen = ({ navigation }: AppStackScreenProps<'Certificates'>): JSX.Element => (
  <SafeAreaView style={styles.root} edges={['top']}>
    <AppBar title="Certificates" back onBack={() => navigation.goBack()} />

    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
      <HeroDark style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <View style={styles.heroSeal}>
            <Icon name="award" size={30} strokeWidth={1.6} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Eyebrow dark>Your achievements</Eyebrow>
            <Text style={styles.heroTitle}>
              {CERTIFICATES.length} certificates <Text style={{ color: colors.accent }}>earned</Text>
            </Text>
            <Text style={styles.heroSub}>30 hours of verified learning.</Text>
          </View>
        </View>
      </HeroDark>

      <View style={{ gap: 12 }}>
        {CERTIFICATES.map((c) => (
          <View key={c.id} style={styles.card}>
            <View style={styles.cardGlow} pointerEvents="none" />
            <View style={styles.cardHead}>
              <View style={styles.seal}>
                <Icon name="award" size={18} strokeWidth={1.6} color={colors.primary} />
              </View>
              <Text style={styles.cardMeta}>
                Issued {c.issued} · {c.hours}
              </Text>
            </View>
            <Text style={styles.cardTitle}>{c.title}</Text>
            <View style={styles.cardActions}>
              <Button variant="secondary" size="sm" icon="external-link">View</Button>
              <Button variant="ghost" size="sm" icon="share-2">Share</Button>
              <Button variant="ghost" size="sm" icon="download">PDF</Button>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.next}>
        <Icon name="trophy" size={28} color={colors.bodyGreen} />
        <Text style={styles.nextTitle}>2 courses away from your next certificate</Text>
        <Text style={styles.nextBody}>
          Complete <Text style={{ color: colors.primary, fontWeight: '700' }}>Mathematics Foundations</Text> to add it to your collection.
        </Text>
      </View>
    </ScrollView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  heroSeal: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 17,
    fontWeight: '600',
    color: colors.white,
    marginTop: 8,
  },
  heroSub: {
    fontFamily: fontFamily.body,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    padding: 16,
    overflow: 'hidden',
    gap: 10,
  },
  cardGlow: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(188,233,85,0.10)',
    right: -40,
    top: -40,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  seal: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMeta: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500',
    flex: 1,
  },
  cardTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 6,
  },
  next: {
    marginTop: 24,
    padding: 16,
    backgroundColor: colors.lightGray,
    borderRadius: radii.lg,
    alignItems: 'center',
  },
  nextTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 8,
    textAlign: 'center',
  },
  nextBody: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.bodyGreen,
    marginTop: 4,
    textAlign: 'center',
  },
});

export default CertificatesScreen;
