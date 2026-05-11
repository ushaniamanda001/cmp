import React, { useEffect, useMemo, useRef } from 'react';
import { Modal, View, Text, StyleSheet, Animated, Easing, Pressable } from 'react-native';
import Icon from '@components/Icon';
import Button from '@components/Button';
import Eyebrow from '@components/Eyebrow';
import { colors, fontFamily, radii } from '@constants/theme';

type CelebrationProps = {
  open: boolean;
  onClose: () => void;
  lessonTitle?: string;
};

type ConfettiPiece = {
  dx: number;
  dy: number;
  delay: number;
  color: string;
};

const Celebration = ({ open, onClose, lessonTitle = 'Lesson complete' }: CelebrationProps): JSX.Element => {
  const pop = useRef(new Animated.Value(0)).current;
  const confetti = useMemo<ConfettiPiece[]>(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const dist = 120 + Math.random() * 80;
        const palette = ['#BCE955', '#A8D43D', '#152A24', '#3DB55F', '#FFFFFF'];
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          delay: Math.random() * 200,
          color: palette[i % palette.length],
        };
      }),
    [open],
  );

  useEffect(() => {
    if (open) {
      pop.setValue(0);
      Animated.timing(pop, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [open, pop]);

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        {confetti.map((c, i) => {
          const tx = pop.interpolate({ inputRange: [0, 1], outputRange: [0, c.dx] });
          const ty = pop.interpolate({ inputRange: [0, 1], outputRange: [0, c.dy] });
          const rot = pop.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '540deg'] });
          const op = pop.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 0.4, 0] });
          return (
            <Animated.View
              key={i}
              style={[
                styles.confetti,
                {
                  backgroundColor: c.color,
                  opacity: op,
                  transform: [{ translateX: tx }, { translateY: ty }, { rotate: rot }],
                },
              ]}
            />
          );
        })}
        <Pressable style={styles.panel} onPress={() => undefined}>
          <View style={styles.ring}>
            <Icon name="check" size={40} strokeWidth={3} color={colors.primary} />
          </View>
          <Eyebrow>Lesson complete</Eyebrow>
          <Text style={styles.heading}>Nicely done.</Text>
          <Text style={styles.subtext}>
            You finished <Text style={styles.bold}>{lessonTitle}</Text>. Your streak just hit{' '}
            <Text style={styles.bold}>5 days</Text>.
          </Text>
          <View style={styles.actions}>
            <Button variant="secondary" size="sm" block onPress={onClose}>
              Back
            </Button>
            <Button variant="primary" size="sm" block iconAfter="arrow-right" onPress={onClose}>
              Next lesson
            </Button>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(21,42,36,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confetti: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 8,
    height: 12,
    borderRadius: 2,
  },
  panel: {
    width: '84%',
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: 'center',
  },
  ring: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heading: {
    fontFamily: fontFamily.heading,
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 12,
    marginBottom: 8,
  },
  subtext: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: colors.bodyGreen,
    textAlign: 'center',
    marginBottom: 18,
    lineHeight: 20,
  },
  bold: {
    color: colors.primary,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    marginTop: 4,
  },
});

export default Celebration;
