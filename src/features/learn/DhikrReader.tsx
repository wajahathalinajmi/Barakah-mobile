import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, View, type LayoutRectangle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import Animated, { FadeOut } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { SanctuarySurface } from '@/features/sanctuary/SanctuarySurface';
import { SilkBookmarkRibbon } from '@/features/sanctuary/SilkBookmarkRibbon';
import { DhikrMihrab } from './DhikrMihrab';
import { VectorIcon } from '@/features/sanctuary/VectorIcon';
import { DhikrDayHistory } from './DhikrDayHistory';
import { sanctuaryHaptic } from '@/features/sanctuary/haptics';
import { sanctuaryStroke, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { arabicTypography } from '@/theme/sanctuaryTokens';
import { useApp } from '@/state/AppProvider';
import { openSource } from '@/services/externalLinks';
import { addDailyCounter, cleanDhikrName, countersForDay, incrementDailyCounter } from '../home/tasbeehData';
import { LearnAudio, useLearnAudio } from './LearnAudio';
import { loadProphetAyah } from './library';
import { BeadedThread } from './DhikrProgress';
import { freePassage, type DhikrPassage } from './dhikrReaderData';

const freeTasbihName = 'Free Tasbih';
const isFreeTasbih = (row: { name: string }) =>
  cleanDhikrName(row.name).normalize('NFKC').toLocaleLowerCase() === freeTasbihName.toLocaleLowerCase();

export type DhikrSelection = { title: string; passages: readonly DhikrPassage[]; index: number; free?: boolean };

export function DhikrTextButton({ label, onPress, disabled }: {
  label: string; onPress: () => void; disabled?: boolean;
}) {
  const theme = useSanctuaryTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} style={styles.button}>
    <Text style={[typography.ui, { color: disabled ? theme.muted : theme.action }]}>{label}</Text>
  </Pressable>;
}

export function DhikrReader({ selection, date, onClose }: { selection: DhikrSelection; date: string; onClose: () => void }) {
  const theme = useSanctuaryTheme();
  const reducedMotion = useReducedMotion();
  const { state, updateState } = useApp();
  const audio = useLearnAudio();
  const [headerButton, setHeaderButton] = useState<LayoutRectangle>();
  const [index, setIndex] = useState(selection.index);
  const [panel, setPanel] = useState<'contents' | 'source' | 'options' | 'history'>();
  const [freeTarget, setFreeTarget] = useState<number>();
  const [roundStart, setRoundStart] = useState(0);
  const [layer, setLayer] = useState(0);
  const [sessionCounts, setSessionCounts] = useState<Record<string, number>>({});
  const [attempt, setAttempt] = useState(0);
  const [verse, setVerse] = useState<{ ayah: string; arabic?: string; meaning?: string; error?: boolean }>();
  const free = selection.free === true;
  const passage = free ? freePassage : selection.passages[index];
  const ayah = passage?.ayah;

  useEffect(() => {
    if (!ayah) return;
    const controller = new AbortController();
    loadProphetAyah(ayah, controller.signal).then(
      result => { if (!controller.signal.aborted) setVerse({ ayah, ...result }); },
      () => { if (!controller.signal.aborted) setVerse({ ayah, error: true }); },
    );
    return () => controller.abort();
  }, [ayah, attempt]);

  const displayedVerse = verse?.ayah === ayah ? verse : undefined;
  const counter = free ? countersForDay(state, date).find(isFreeTasbih) : undefined;
  const countKey = passage?.countKey;
  const countInSession = countKey?.startsWith('hisn:');
  const counts = countInSession ? sessionCounts : state.adhkarCounts[date];
  const count = free ? Math.max(0, (counter?.count ?? 0) - roundStart) : countKey ? counts?.[countKey] ?? 0 : 0;
  const target = free ? freeTarget : passage?.target;
  const saved = !!passage && state.savedDuaIds.includes(passage.id);
  const completed = !!target && count >= target;
  const countable = free || !!countKey;
  const close = () => { audio.stop(); onClose(); };

  function goTo(next: number) {
    audio.stop();
    setIndex(next);
    setPanel(undefined);
  }

  function increment() {
    if (!countable || completed) return;
    if (free) {
      updateState(draft => {
        addDailyCounter(draft, date, freeTasbihName);
        const row = countersForDay(draft, date).find(isFreeTasbih);
        if (row) incrementDailyCounter(draft, date, row.id);
      });
    } else if (countKey && countInSession) {
      setSessionCounts(previous => {
        const value = previous[countKey] ?? 0;
        return target && value >= target ? previous : { ...previous, [countKey]: value + 1 };
      });
    } else if (countKey) {
      updateState(draft => {
        const counts = draft.adhkarCounts[date] ??= {};
        const previous = counts[countKey] ?? 0;
        if (!target || previous < target) counts[countKey] = previous + 1;
      });
    }
    sanctuaryHaptic(target && count + 1 === target ? 'completion' : 'impact');
  }

  function toggleSave() {
    if (!passage) return;
    updateState(draft => {
      draft.savedDuaIds = draft.savedDuaIds.includes(passage.id)
        ? draft.savedDuaIds.filter(id => id !== passage.id) : [...draft.savedDuaIds, passage.id];
    });
    sanctuaryHaptic('selection');
  }

  const next = index + 1 < selection.passages.length;
  const turns = useRef({ next: () => {}, previous: () => {} });
  turns.current = {
    next: () => { if (next) goTo(index + 1); },
    previous: () => { if (index > 0) goTo(index - 1); },
  };
  const pager = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => Math.abs(dx) > 24 && Math.abs(dx) > 2 * Math.abs(dy),
    onPanResponderRelease: (_, { dx }) => {
      if (dx < -54) turns.current.next();
      if (dx > 54) turns.current.previous();
    },
  }), []);

  const prose = [typography.editorial, styles.prose, { color: theme.inkTranslation }];
  const reflection = [typography.editorialItalic, styles.translation, { color: theme.inkTranslation }];
  const meta = [typography.ui, styles.meta, { color: theme.inkMuted }];
  const kicker = [typography.ui, styles.kicker, { color: theme.goldPrimary }];
  const arabic = passage?.arabic || displayedVerse?.arabic;
  const translation = passage?.translation || displayedVerse?.meaning;
  const category = free ? 'Daily Tasbih' : countKey?.startsWith('morning-') || countKey?.startsWith('evening-')
    ? 'Daily Remembrance' : selection.title;
  const context = passage?.context?.split(/\n\s*\n/).filter(text => !/^once$/i.test(text.trim())).join('\n\n');
  const cycleLayer = () => setLayer(value => (value + 1) % 3);
  const cycleTarget = () => setFreeTarget(value => value === undefined ? 33 : value === 33 ? 99 : undefined);
  const rule = <View style={[styles.rule, { backgroundColor: theme.hairline }]} />;

  return <Modal visible presentationStyle="fullScreen" animationType={reducedMotion ? 'none' : 'slide'}
    onRequestClose={() => panel ? setPanel(undefined) : close()} statusBarTranslucent navigationBarTranslucent>
    <SanctuarySurface>
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.fill} accessibilityViewIsModal>
        {panel ? <>
          <View testID={panel === 'source' ? 'dhikr-source-sheet' : undefined} style={[styles.sheetHeader, { borderColor: theme.hairline }]}>
            <Pressable accessibilityRole="button" onPress={() => setPanel(undefined)} style={styles.button}>
              <Text style={[typography.ui, { color: theme.inkPrimary, fontSize: 13 }]}>← Back</Text>
            </Pressable>
            <View pointerEvents="none" style={styles.sheetHeading}>
              <Text accessibilityRole="header" style={kicker}>
                {{ contents: 'Contents', source: 'Virtue & Context', options: 'Options', history: 'Dhikr history' }[panel]}
              </Text>
            </View>
          </View>
          <ScrollView key={panel} contentContainerStyle={styles.editorial}>
            {panel === 'contents' && selection.passages.map((item, i) =>
              <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: i === index }}
                onPress={() => goTo(i)} style={[styles.contentsRow, { borderColor: theme.hairline }]}>
                <Text style={[typography.editorial, { color: i === index ? theme.action : theme.ink, fontSize: 18 }]}
                  numberOfLines={3}>{item.label}</Text>
              </Pressable>)}
            {panel === 'source' && <>
              {!!arabic && <Text selectable accessibilityLanguage="ar"
                style={[arabicTypography, styles.sourceArabic, { color: theme.inkPrimary }]}>{arabic}</Text>}
              <View style={styles.ornament}>{rule}<Text style={kicker}>✦</Text>{rule}</View>
              {!!translation && <View style={styles.section}>
                <Text style={kicker}>Reflection</Text><Text selectable style={prose}>{translation}</Text>
              </View>}
              {!!context && <View style={styles.section}>
                <Text style={kicker}>Virtue & Quiet Context</Text><Text selectable style={prose}>{context}</Text>
              </View>}
              <View style={styles.section}>
                <Text style={kicker}>Source</Text>
                {passage?.source.filter(source => !source.startsWith('Seen-Arabic Adhkar database')).map((source, i) =>
                  <Text key={i} selectable style={[typography.editorialItalic, styles.prose, { color: theme.inkMuted }]}>{source}</Text>)}
                {!!passage?.url && <DhikrTextButton label="Open original source ↗" onPress={() => void openSource(passage.url!)} />}
              </View>
            </>}
            {panel === 'options' && <>
              {!free && <DhikrTextButton label="Contents" onPress={() => setPanel('contents')} />}
              <DhikrTextButton label="Cycle text layers" onPress={cycleLayer} />
              <DhikrTextButton label="Virtue & Context" onPress={() => setPanel('source')} />
              {!!passage?.audio && <LearnAudio url={passage.audio} />}
              {free && <>
                <DhikrTextButton label={`Target: ${target ?? '∞'} ↻`} onPress={cycleTarget} />
                <DhikrTextButton label="Start a new count" onPress={() => { setRoundStart(counter?.count ?? 0); setPanel(undefined); }} />
                <DhikrTextButton label="Dhikr history" onPress={() => setPanel('history')} />
              </>}
            </>}
            {panel === 'history' && <DhikrDayHistory />}
          </ScrollView>
        </> : <>
          {!free && <DhikrMihrab key={index} headerButton={headerButton} progress={target ? Math.min(1, count / target) : 0} />}
          <View style={styles.header}>
            <Pressable accessibilityRole="button" style={styles.button} onPress={close}
              onLayout={event => setHeaderButton(event.nativeEvent.layout)}>
              <Text style={[typography.ui, { color: theme.inkPrimary, fontSize: 13 }]}>{`← ${selection.title}`}</Text>
            </Pressable>
            <Text style={meta}>{free ? 'Unguided' : `${index + 1} / ${selection.passages.length}`}</Text>
            <SilkBookmarkRibbon saved={saved} onToggle={toggleSave} metallic />
          </View>
          <View style={styles.fill} {...pager.panHandlers}>
          <ScrollView key={index} style={styles.fill} contentContainerStyle={styles.canvas} showsVerticalScrollIndicator={false}>
            <Pressable accessible={false} onPress={increment} disabled={!countable || completed} style={[styles.countSurface, free && styles.freeCenter]}>
              {!!arabic && layer !== 1 && <Text selectable={free} accessibilityLanguage="ar"
                style={[arabicTypography, styles.arabic, { color: theme.inkPrimary }]}>{arabic}</Text>}
              {!!passage?.transliteration && layer === 0 && <Text style={meta}>{passage.transliteration}</Text>}
              {!!translation && layer !== 2 && <Text style={reflection}>{translation}</Text>}
              <View style={styles.contextRow}>
                <Text style={meta}>{category}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Virtue & Context"
                  style={styles.button} onPress={event => { event.stopPropagation(); setPanel('source'); }}>
                  <Text style={[meta, { color: theme.goldPrimary }]}>Virtue & Context ↗</Text>
                </Pressable>
              </View>
              {free && <BeadedThread count={count} />}
            </Pressable>
            {!!ayah && !displayedVerse && <Text style={meta} accessibilityLiveRegion="polite">Loading cited ayah…</Text>}
            {displayedVerse?.error && <DhikrTextButton label="Ayah unavailable · Try again"
              onPress={() => { setVerse(undefined); setAttempt(value => value + 1); }} />}
          </ScrollView>
          {next && <Pressable accessibilityRole="button" accessibilityLabel="Next dhikr" onPress={turns.current.next} style={styles.swipeCue}>
            <Text style={[typography.ui, { fontSize: 14, color: theme.inkMuted, opacity: 0.35 }]}>&gt;</Text>
          </Pressable>}
          </View>
          {countable && <View pointerEvents="none" style={styles.whisperSlot}>
            {count === 0 && <Animated.Text exiting={reducedMotion ? undefined : FadeOut.duration(200)} style={[meta, styles.whisper]}>
              TAP ANYWHERE ON THE PAGE TO COUNT
            </Animated.Text>}
          </View>}
          <View style={styles.dock}>
            <Pressable accessibilityRole="button" accessibilityLabel={free ? 'Cycle text layers' : 'Contents'}
              onPress={free ? cycleLayer : () => setPanel('contents')} style={[styles.circle, { borderColor: theme.hairline }]}>
              <VectorIcon name="layers" color={theme.inkMuted} size={19} />
            </Pressable>
            <View style={styles.dockCenter}>
              {countable && <Pressable accessibilityRole="button" accessibilityLiveRegion="polite"
                accessibilityState={{ disabled: completed }} accessibilityLabel={`Count recitation: ${count}${target ? ` of ${target}` : ''}`}
                onPress={increment} disabled={completed} style={styles.button}>
                <Text style={[typography.ui, styles.pill, { color: completed ? theme.goldPrimary : theme.inkPrimary,
                  borderColor: completed ? theme.goldPrimary : theme.hairline, backgroundColor: theme.goldGlow }]}>
                  {count} / {target ?? '∞'}
                </Text>
              </Pressable>}
              {free && <Pressable accessibilityRole="button" onPress={cycleTarget} style={styles.target}>
                <Text style={meta}>Target: {target ?? '∞'} ↻</Text>
              </Pressable>}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Options" onPress={() => setPanel('options')}
              style={[styles.circle, { borderColor: theme.hairline }]}>
              <Svg width={18} height={18} viewBox="0 0 18 18" pointerEvents="none">
                {[4.5, 9, 13.5].map(x => <Circle key={x} cx={x} cy={9} r={1.2} fill={theme.inkPrimary} opacity={0.75} />)}
              </Svg>
            </Pressable>
          </View>
        </>}
      </SafeAreaView>
    </SanctuarySurface>
  </Modal>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  button: { minHeight: 48, minWidth: 48, flexShrink: 1, paddingHorizontal: 8, justifyContent: 'center' },
  header: { minHeight: 54, paddingLeft: 16, paddingRight: 68, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetHeader: { minHeight: 54, justifyContent: 'center', alignItems: 'flex-start', borderBottomWidth: sanctuaryStroke, paddingHorizontal: 17 },
  sheetHeading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  canvas: { flexGrow: 1, paddingHorizontal: 23, paddingVertical: 18 },
  swipeCue: { position: 'absolute', right: 12, top: '50%', transform: [{ translateY: -22 }],
    minHeight: 44, minWidth: 24, alignItems: 'flex-end', justifyContent: 'center' },
  freeCenter: { paddingTop: 40 },
  countSurface: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 7 },
  arabic: { fontSize: 34, lineHeight: 63, textAlign: 'center', writingDirection: 'rtl' },
  sourceArabic: { fontSize: 27, lineHeight: 51, textAlign: 'center', writingDirection: 'rtl' },
  translation: { fontSize: 15.5, lineHeight: 24.5, textAlign: 'center' },
  prose: { fontSize: 16, lineHeight: 25 },
  meta: { fontSize: 11, lineHeight: 17, fontVariant: ['tabular-nums'], textAlign: 'center' },
  contextRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' },
  kicker: { fontSize: 10.5, lineHeight: 16, letterSpacing: 1.4, textTransform: 'uppercase' },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rule: { flex: 1, height: sanctuaryStroke },
  section: { gap: 5 },
  whisperSlot: { minHeight: 25 },
  whisper: { opacity: 0.3, textAlign: 'center', fontSize: 9, letterSpacing: 1.4, paddingVertical: 5 },
  dock: { minHeight: 60, paddingHorizontal: 29, paddingBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  dockCenter: { alignItems: 'center' },
  circle: { width: 44, height: 44, borderRadius: 22, borderWidth: sanctuaryStroke, alignItems: 'center', justifyContent: 'center' },
  pill: { minWidth: 80, textAlign: 'center', borderRadius: 22, borderWidth: sanctuaryStroke, paddingVertical: 6,
    paddingHorizontal: 15, fontSize: 14, fontVariant: ['tabular-nums'] },
  target: { minHeight: 48, justifyContent: 'flex-start', minWidth: 48 },
  editorial: { width: '100%', maxWidth: 580, alignSelf: 'center', padding: 24, paddingBottom: 48, gap: 17 },
  contentsRow: { borderBottomWidth: sanctuaryStroke, minHeight: 48, justifyContent: 'center', paddingVertical: 10 },
});
