import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Avatar from '@components/Avatar';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';

type Props = {
  rating: number;
  students: string;
};

const REVIEWS = [
  { name: 'Mira P.', when: '2 weeks ago', stars: 5, body: 'Clear explanations and the worksheets actually map to what shows up on the test. Worth it.' },
  { name: 'Devon W.', when: '1 month ago', stars: 5, body: "I'd been stuck on linear equations for years. The way it's broken down here finally clicked." },
  { name: 'Ife L.', when: '1 month ago', stars: 4, body: 'Good pace. I would have liked a few more practice problems but the lessons themselves are excellent.' },
];

const RATING_BARS: { stars: number; pct: number }[] = [
  { stars: 5, pct: 78 },
  { stars: 4, pct: 18 },
  { stars: 3, pct: 3 },
  { stars: 2, pct: 1 },
  { stars: 1, pct: 1 },
];

const ReviewList = ({ rating, students }: Props): JSX.Element => (
  <View>
    <View style={styles.summary}>
      <View style={styles.scoreCol}>
        <Text style={styles.score}>{rating}</Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Icon key={n} name="star" size={11} color={colors.accent} fill={colors.accent} />
          ))}
        </View>
        <Text style={styles.learners}>{students} learners</Text>
      </View>
      <View style={{ flex: 1 }}>
        {RATING_BARS.map((b) => (
          <View key={b.stars} style={styles.barRow}>
            <Text style={styles.barLbl}>{b.stars}</Text>
            <Icon name="star" size={10} color={colors.accent} fill={colors.accent} />
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${b.pct}%` }]} />
            </View>
          </View>
        ))}
      </View>
    </View>

    <View style={{ gap: 14 }}>
      {REVIEWS.map((r) => (
        <View key={r.name} style={styles.review}>
          <View style={styles.reviewHead}>
            <Avatar name={r.name} size={32} accent={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.reviewName}>{r.name}</Text>
              <Text style={styles.reviewWhen}>{r.when}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 1 }}>
              {Array.from({ length: r.stars }).map((_, n) => (
                <Icon key={n} name="star" size={11} color={colors.accent} fill={colors.accent} />
              ))}
            </View>
          </View>
          <Text style={styles.reviewBody}>{r.body}</Text>
        </View>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    backgroundColor: colors.lightGray,
    borderRadius: radii.lg,
    marginBottom: 16,
  },
  scoreCol: {
    alignItems: 'center',
  },
  score: {
    fontFamily: fontFamily.heading,
    fontWeight: '700',
    fontSize: 32,
    color: colors.primary,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 1,
    marginTop: 4,
  },
  learners: {
    fontFamily: fontFamily.body,
    fontSize: 10,
    color: colors.muted,
    marginTop: 2,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  barLbl: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.bodyGreen,
    width: 10,
  },
  barTrack: {
    flex: 1,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: 'rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },
  barFill: {
    height: 4,
    borderRadius: radii.full,
    backgroundColor: colors.accent,
  },
  review: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    padding: 14,
  },
  reviewHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  reviewName: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  reviewWhen: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
  },
  reviewBody: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
    lineHeight: 19,
  },
});

export default ReviewList;
