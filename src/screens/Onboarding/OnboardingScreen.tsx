import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Eyebrow, Icon, LogoLockup, StreakRing } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import type { AuthStackScreenProps } from '@navigation/types';

type Slide = {
  eyebrow: string;
  headPre: string;
  headAccent: string;
  body: string;
  art: string;
};

const SLIDES: Slide[] = [
  {
    eyebrow: 'Welcome to EduPath',
    headPre: 'Learn at your ',
    headAccent: 'own pace',
    body: 'A structured online learning portal built for working professionals. Watch expert video lessons whenever you have the time, on whatever device you have.',
    art: 'calculator',
  },
  {
    eyebrow: 'Built for the long run',
    headPre: 'Track every ',
    headAccent: 'step you take',
    body: 'Progress is saved automatically across lessons, courses and devices. See exactly where you left off — and where to go next.',
    art: 'trending-up',
  },
  {
    eyebrow: 'Real expert instructors',
    headPre: 'Lessons from ',
    headAccent: "people who've taught",
    body: 'Every course is built by an instructor with classroom experience. No AI-generated filler, no generic templates.',
    art: 'users',
  },
];

const OnboardingScreen = ({ navigation }: AuthStackScreenProps<'Onboarding'>): JSX.Element => {
  const [i, setI] = useState(0);
  const last = i === SLIDES.length - 1;
  const slide = SLIDES[i];

  const onFinish = () => navigation.navigate('Register');
  const onSkip = () => navigation.navigate('SignIn');

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topRow}>
        <LogoLockup height={20} reversed />
        <Pressable onPress={onSkip}>
          <Text style={styles.skip}>Sign in</Text>
        </Pressable>
      </View>

      <View style={styles.artWrap}>
        <View style={styles.artCard}>
          <View style={styles.miniLessonCard}>
            <View style={styles.miniIcon}>
              <Icon name={slide.art} size={16} color={colors.primary} />
            </View>
            <View>
              <Text style={styles.miniLabel}>LESSON</Text>
              <Text style={styles.miniTitle}>Linear equations</Text>
            </View>
          </View>

          <View style={styles.checkPill}>
            <Icon name="check" size={18} strokeWidth={3} color={colors.primary} />
            <View>
              <Text style={styles.checkTitle}>Lesson 8 complete</Text>
              <Text style={styles.checkSub}>+1 day streak</Text>
            </View>
          </View>

          <View style={styles.centerEmblem} pointerEvents="none">
            <Icon name={slide.art} size={120} strokeWidth={1.1} color="rgba(188,233,85,0.6)" />
          </View>

          <View style={styles.streakSlot}>
            <StreakRing value={5} max={7} dark size={62} strokeWidth={5} />
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <Eyebrow dark>{slide.eyebrow}</Eyebrow>
        <Text style={styles.heading}>
          {slide.headPre}
          <Text style={styles.accent}>{slide.headAccent}</Text>
        </Text>
        <Text style={styles.body}>{slide.body}</Text>

        <View style={styles.dots}>
          {SLIDES.map((_, n) => (
            <View key={n} style={[styles.dot, n === i && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.actions}>
          {i > 0 ? (
            <Button
              variant="secondary"
              size="lg"
              icon="arrow-left"
              onPress={() => setI(i - 1)}
              style={styles.backBtn}
              textStyle={{ color: colors.white }}
            >
              Back
            </Button>
          ) : null}
          <Button
            variant="primary"
            size="lg"
            block
            iconAfter="arrow-right"
            onPress={() => (last ? onFinish() : setI(i + 1))}
            style={{ flex: 1 }}
          >
            {last ? 'Get started' : 'Continue'}
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 24,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skip: {
    color: 'rgba(255,255,255,0.65)',
    fontFamily: fontFamily.body,
    fontSize: 14,
    fontWeight: '600',
    padding: 8,
  },
  artWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  artCard: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 380,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    borderRadius: radii.xxl,
    padding: 28,
    position: 'relative',
    overflow: 'hidden',
  },
  miniLessonCard: {
    position: 'absolute',
    top: 18,
    left: 18,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 2,
  },
  miniIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniLabel: {
    fontFamily: fontFamily.body,
    fontSize: 9,
    fontWeight: '600',
    color: colors.muted,
    letterSpacing: 0.4,
  },
  miniTitle: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  checkPill: {
    position: 'absolute',
    bottom: 36,
    right: 18,
    backgroundColor: colors.accent,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 2,
  },
  checkTitle: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  checkSub: {
    fontFamily: fontFamily.body,
    fontSize: 10,
    color: colors.primary,
    opacity: 0.7,
  },
  centerEmblem: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakSlot: {
    position: 'absolute',
    bottom: 18,
    left: 22,
    zIndex: 2,
  },
  content: {
    paddingTop: 24,
    paddingHorizontal: 4,
  },
  heading: {
    fontFamily: fontFamily.heading,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 32,
    letterSpacing: -0.56,
    color: colors.white,
    marginTop: 14,
    marginBottom: 12,
  },
  accent: {
    color: colors.accent,
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.7)',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 16,
    marginBottom: 16,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  dotActive: {
    width: 22,
    backgroundColor: colors.accent,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 6,
  },
  backBtn: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
  },
});

export default OnboardingScreen;
