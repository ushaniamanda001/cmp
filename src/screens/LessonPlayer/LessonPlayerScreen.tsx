import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Avatar, Button, Celebration, Icon, IconButton, TabStrip } from '@components/index';
import { colors, fontFamily, radii } from '@constants/theme';
import type { AppStackScreenProps } from '@navigation/types';

const TABS = [
  { id: 'lessons', label: 'Lessons' },
  { id: 'materials', label: 'Materials' },
  { id: 'discussion', label: 'Q&A' },
];

type Status = 'done' | 'active' | 'todo';

const LESSONS: { n: number; title: string; time: string; status: Status }[] = [
  { n: 6, title: 'Number sense & operations', time: '18 min', status: 'done' },
  { n: 7, title: 'Fractions, decimals, percents', time: '22 min', status: 'done' },
  { n: 8, title: 'Algebra: Linear Equations', time: '26 min', status: 'active' },
  { n: 9, title: 'Algebra: Inequalities', time: '20 min', status: 'todo' },
  { n: 10, title: 'Geometry foundations', time: '24 min', status: 'todo' },
];

const MATERIALS = [
  { ico: 'file-text', name: 'Linear Equations · Worksheet', size: 'PDF · 312 KB' },
  { ico: 'clipboard-check', name: 'Lesson 8 · Practice quiz', size: '10 questions' },
  { ico: 'file-spreadsheet', name: 'Lesson 8 · Solution key', size: 'PDF · 218 KB' },
];

const LessonPlayerScreen = ({ navigation }: AppStackScreenProps<'LessonPlayer'>): JSX.Element => {
  const [playing, setPlaying] = useState(true);
  const [showCaption, setShowCaption] = useState(true);
  const [tab, setTab] = useState('lessons');
  const [progress, setProgress] = useState(40);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setProgress((p) => Math.min(p + 0.5, 100)), 200);
    return () => clearInterval(id);
  }, [playing]);

  const seconds = Math.round(progress * 0.01 * 26 * 60);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const elapsed = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.black }}>
        <View style={styles.video}>
          <LinearGradient
            colors={['#0F1F1A', '#000000']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.videoTopBar}>
            <Pressable onPress={() => navigation.goBack()} style={styles.videoIcoBtn}>
              <Icon name="arrow-left" size={18} color={colors.white} />
            </Pressable>
            <Text style={styles.videoTitle} numberOfLines={1}>
              Algebra: Linear Equations
            </Text>
            <Pressable style={styles.videoIcoBtn}>
              <Icon name="cast" size={16} color={colors.white} />
            </Pressable>
            <Pressable style={styles.videoIcoBtn}>
              <Icon name="more-vertical" size={16} color={colors.white} />
            </Pressable>
          </View>

          {showCaption && (
            <View style={styles.caption}>
              <Text style={styles.captionText}>
                "…remember, the slope is rise over run, so for every <Text style={{ color: colors.accent, fontWeight: '700' }}>one unit</Text> of x…"
              </Text>
            </View>
          )}

          <Pressable style={styles.playBtn} onPress={() => setPlaying((p) => !p)}>
            <Icon name={playing ? 'pause' : 'play'} size={28} color={colors.white} />
          </Pressable>

          <View style={styles.controls}>
            <View style={styles.scrub}>
              <View style={[styles.scrubFill, { width: `${progress}%` }]} />
            </View>
            <View style={styles.controlsRow}>
              <Text style={styles.time}>{elapsed}</Text>
              <Pressable style={styles.smallBtn}><Icon name="skip-back" size={14} color={colors.white} /></Pressable>
              <Pressable style={styles.smallBtn}><Icon name="rewind" size={14} color={colors.white} /></Pressable>
              <Pressable style={styles.smallBtn} onPress={() => setPlaying((p) => !p)}>
                <Icon name={playing ? 'pause' : 'play'} size={14} color={colors.white} />
              </Pressable>
              <Pressable style={styles.smallBtn}><Icon name="fast-forward" size={14} color={colors.white} /></Pressable>
              <Pressable style={styles.smallBtn}><Icon name="skip-forward" size={14} color={colors.white} /></Pressable>
              <View style={{ flex: 1 }} />
              <Pressable
                onPress={() => setShowCaption((c) => !c)}
                style={[styles.ccBtn, showCaption && styles.ccBtnOn]}
              >
                <Text style={[styles.ccText, showCaption && { color: colors.accent }]}>CC</Text>
              </Pressable>
              <Pressable style={styles.smallBtn}><Icon name="settings-2" size={14} color={colors.white} /></Pressable>
              <Text style={[styles.time, { opacity: 0.7 }]}>26:00</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView style={styles.body} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={styles.tagRow}>
          <View style={styles.tagAccent}>
            <Text style={styles.tagAccentText}>Lesson 8</Text>
          </View>
          <Text style={styles.tagSub}>Mathematics Foundations</Text>
        </View>
        <Text style={styles.lessonHeading}>Algebra: Linear Equations</Text>
        <View style={styles.lessonMeta}>
          <Icon name="clock" size={12} color={colors.bodyGreen} />
          <Text style={styles.lessonMetaText}>26 min</Text>
          <Icon name="user" size={12} color={colors.bodyGreen} />
          <Text style={styles.lessonMetaText}>Dr. Priya Anand</Text>
        </View>

        <View style={styles.actionRow}>
          {(['Save', 'Ask', 'Notes'] as const).map((label, i) => (
            <Pressable key={label} style={styles.actionBtn}>
              <Icon name={['bookmark', 'message-square', 'download'][i]} size={14} color={colors.primary} />
              <Text style={styles.actionText}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ marginTop: 16 }}>
          <TabStrip items={TABS} active={tab} onChange={setTab} />
        </View>

        {tab === 'lessons' && (
          <View style={styles.lessonsList}>
            {LESSONS.map((l) => {
              const isActive = l.status === 'active';
              const numBg =
                l.status === 'done' ? 'rgba(61,181,95,0.16)' : isActive ? colors.accent : colors.lightGray;
              const numColor = l.status === 'done' ? colors.successDeep : colors.primary;
              return (
                <View
                  key={l.n}
                  style={[styles.lessonRow, isActive && styles.lessonRowActive]}
                >
                  <View style={[styles.lessonNum, { backgroundColor: numBg }]}>
                    {l.status === 'done' ? (
                      <Icon name="check" size={18} strokeWidth={3} color={numColor} />
                    ) : isActive ? (
                      <Icon name="play" size={16} color={numColor} />
                    ) : (
                      <Text style={styles.lessonNumText}>{l.n}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lessonNumLabel}>Lesson {l.n}</Text>
                    <Text style={styles.lessonRowTitle} numberOfLines={1}>{l.title}</Text>
                    <View style={styles.lessonInline}>
                      <Icon name="clock" size={11} color={colors.muted} />
                      <Text style={styles.lessonInlineText}>{l.time}</Text>
                    </View>
                  </View>
                  <Icon
                    name={isActive ? 'headphones' : 'chevron-right'}
                    size={16}
                    color={isActive ? colors.primary : colors.muted}
                  />
                </View>
              );
            })}
          </View>
        )}

        {tab === 'materials' && (
          <View style={styles.lessonsList}>
            {MATERIALS.map((m) => (
              <View key={m.name} style={styles.lessonRow}>
                <View style={[styles.lessonNum, { backgroundColor: colors.lightGray }]}>
                  <Icon name={m.ico} size={18} color={colors.bodyGreen} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.lessonRowTitle}>{m.name}</Text>
                  <Text style={styles.lessonInlineText}>{m.size}</Text>
                </View>
                <Icon name="download" size={16} color={colors.muted} />
              </View>
            ))}
          </View>
        )}

        {tab === 'discussion' && (
          <View style={{ marginTop: 14 }}>
            <View style={styles.qaCard}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Avatar name="Mira P" size={32} accent={colors.primary} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.qaName}>Mira P.</Text>
                    <Text style={styles.qaWhen}>· 2d ago</Text>
                  </View>
                  <Text style={styles.qaBody}>
                    For practice problem 4, did anyone else get x = 7? Worked through it twice.
                  </Text>
                  <View style={styles.qaActions}>
                    <View style={styles.qaActionItem}>
                      <Icon name="thumbs-up" size={11} color={colors.bodyGreen} />
                      <Text style={styles.qaActionText}>4</Text>
                    </View>
                    <View style={styles.qaActionItem}>
                      <Icon name="message-circle" size={11} color={colors.bodyGreen} />
                      <Text style={styles.qaActionText}>2 replies</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
            <Button variant="secondary" size="sm" block icon="plus" style={{ marginTop: 12 }}>
              Ask a question
            </Button>
          </View>
        )}

        <View style={styles.bottomActions}>
          <Button variant="secondary" icon="arrow-left" style={{ flex: 1 }}>Previous</Button>
          <Button variant="primary" icon="check" style={{ flex: 1.4 }} onPress={() => setCelebrate(true)}>
            Mark complete
          </Button>
        </View>
      </ScrollView>

      <Celebration
        open={celebrate}
        onClose={() => {
          setCelebrate(false);
          navigation.goBack();
        }}
        lessonTitle="Algebra: Linear Equations"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.black,
  },
  video: {
    aspectRatio: 16 / 10,
    backgroundColor: colors.black,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  videoTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 3,
  },
  videoIcoBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoTitle: {
    flex: 1,
    color: colors.white,
    fontFamily: fontFamily.heading,
    fontSize: 14,
    fontWeight: '600',
  },
  caption: {
    position: 'absolute',
    bottom: 56,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    zIndex: 1,
  },
  captionText: {
    color: colors.white,
    fontFamily: fontFamily.body,
    fontSize: 12,
    textAlign: 'center',
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 6,
    zIndex: 2,
  },
  scrub: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  scrubFill: {
    height: 3,
    backgroundColor: colors.accent,
    borderRadius: radii.full,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  time: {
    color: colors.white,
    fontFamily: fontFamily.mono,
    fontSize: 11,
  },
  smallBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ccBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  ccBtnOn: {
    backgroundColor: 'rgba(188,233,85,0.2)',
  },
  ccText: {
    color: colors.white,
    fontFamily: fontFamily.body,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  body: {
    flex: 1,
    backgroundColor: colors.pageBg,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  tagAccent: {
    backgroundColor: colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  tagAccentText: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  tagSub: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
  },
  lessonHeading: {
    fontFamily: fontFamily.heading,
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  lessonMetaText: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: colors.bodyGreen,
    marginRight: 8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.lightGray,
    paddingVertical: 8,
    borderRadius: radii.full,
  },
  actionText: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  lessonsList: {
    marginTop: 14,
    gap: 10,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    padding: 12,
  },
  lessonRowActive: {
    borderColor: colors.primary,
    borderWidth: 2,
    padding: 11,
  },
  lessonNum: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonNumText: {
    fontFamily: fontFamily.heading,
    fontWeight: '700',
    fontSize: 14,
    color: colors.primary,
  },
  lessonNumLabel: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500',
  },
  lessonRowTitle: {
    fontFamily: fontFamily.heading,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginVertical: 1,
  },
  lessonInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lessonInlineText: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
  },
  qaCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radii.lg,
    padding: 14,
  },
  qaName: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  qaWhen: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.muted,
  },
  qaBody: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: colors.bodyGreen,
    marginTop: 4,
    lineHeight: 19,
  },
  qaActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  qaActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  qaActionText: {
    fontFamily: fontFamily.body,
    fontSize: 11,
    color: colors.bodyGreen,
    fontWeight: '600',
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    alignItems: 'center',
  },
});

export default LessonPlayerScreen;
