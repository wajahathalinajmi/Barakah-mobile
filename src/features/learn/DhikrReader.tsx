import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReducedMotion } from '@/components/ScrollTools';
import { SanctuarySurface } from '@/features/sanctuary/SanctuarySurface';
import { SilkBookmarkRibbon } from '@/features/sanctuary/SilkBookmarkRibbon';
import { UnifiedBookDock } from '@/features/sanctuary/UnifiedBookDock';
import { sanctuaryHaptic } from '@/features/sanctuary/haptics';
import { sanctuaryStroke, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { arabicTypography } from '@/theme/sanctuaryTokens';
import { useApp } from '@/state/AppProvider';
import { openSource } from '@/services/externalLinks';
import { addDailyCounter, cleanDhikrName, countersForDay, incrementDailyCounter } from '../home/tasbeehData';
import { LearnAudio, useLearnAudio } from './LearnAudio';
import { loadProphetAyah } from './library';
import { BeadedThread, MihrabProgress } from './DhikrProgress';
import type { DhikrPassage } from './dhikrReaderData';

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
  const [index, setIndex] = useState(selection.index);
  const [panel, setPanel] = useState<'contents' | 'source'>();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [sessionCounts, setSessionCounts] = useState<Record<string, number>>({});
  const [attempt, setAttempt] = useState(0);
  const [verse, setVerse] = useState<{ ayah: string; arabic?: string; meaning?: string; error?: boolean }>();
  const passage = selection.passages[index];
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
  const free = selection.free === true;
  const counter = free ? countersForDay(state, date).find(isFreeTasbih) : undefined;
  const countKey = passage?.countKey;
  const countInSession = countKey?.startsWith('hisn:');
  const counts = countInSession ? sessionCounts : state.adhkarCounts[date];
  const count = free ? counter?.count ?? 0 : countKey ? counts?.[countKey] ?? 0 : 0;
  const target = passage?.target;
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
    if (completed) return;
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

  const prose = [typography.editorial, styles.prose, { color: theme.inkTranslation }];
  const meta = [typography.ui, styles.meta, { color: theme.secondary }];
  const arabic = passage?.arabic || displayedVerse?.arabic;
  const translation = passage?.translation || displayedVerse?.meaning;

  return <Modal visible presentationStyle="fullScreen" animationType={reducedMotion ? 'none' : 'slide'}
    onRequestClose={() => panel ? setPanel(undefined) : close()} statusBarTranslucent navigationBarTranslucent>
    <SanctuarySurface>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.fill} accessibilityViewIsModal>
        {panel ? <>
          <View style={[styles.header, { borderBottomWidth: sanctuaryStroke, borderColor: theme.hairline }]}>
            <DhikrTextButton label="← Back" onPress={() => setPanel(undefined)} />
            <Text accessibilityRole="header" style={[typography.editorial, styles.headerTitle, { color: theme.ink }]}>
              {panel === 'contents' ? 'Contents' : 'Source & Context'}
            </Text>
          </View>
          <ScrollView key={panel} contentContainerStyle={styles.editorial}>
            {panel === 'contents' ? selection.passages.map((item, i) =>
              <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: i === index }}
                onPress={() => goTo(i)} style={[styles.contentsRow, { borderColor: theme.hairline }]}>
                <Text style={[typography.editorial, { color: i === index ? theme.action : theme.ink, fontSize: 18 }]}
                  numberOfLines={3}>{item.label}</Text>
              </Pressable>)
              : <>
                {passage?.source.map((source, i) => <Text key={i} selectable style={prose}>{source}</Text>)}
                {!!passage?.context && <Text selectable style={prose}>{passage.context}</Text>}
                {!!passage?.url && <DhikrTextButton label="Open original source ↗" onPress={() => void openSource(passage.url!)} />}
              </>}
          </ScrollView>
        </> : <>
          <View style={[styles.header, passage && styles.bookmarkSpace]}>
            <DhikrTextButton label={`← ${selection.title}`} onPress={close} />
            {!!passage && <Text style={meta}>{index + 1} / {selection.passages.length}</Text>}
            {!!passage && <SilkBookmarkRibbon saved={saved} onToggle={toggleSave} metallic />}
          </View>
          <View style={styles.stage} onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
            {!free && <MihrabProgress key={index} {...size} progress={target ? Math.min(1, count / target) : 0} />}
            <ScrollView key={index} style={styles.fill} contentContainerStyle={styles.canvas} showsVerticalScrollIndicator={false}>
              <Pressable accessible={false} disabled={!countable || completed} onPress={increment} style={styles.countSurface}>
                {!!arabic && <Text accessibilityLanguage="ar" style={[arabicTypography, styles.arabic, { color: theme.ink }]}>{arabic}</Text>}
                {!!passage?.transliteration && <Text style={meta}>{passage.transliteration}</Text>}
                {!!translation && <Text style={[prose, styles.center]}>{translation}</Text>}
                {free && <>
                  <BeadedThread count={count} />
                  <Text style={[typography.editorial, { color: theme.action, fontSize: 38 }]}>{count}</Text>
                </>}
                {countable && <Pressable accessibilityRole="button" accessibilityLiveRegion="polite"
                  accessibilityLabel={`Count recitation: ${count}${target ? ` of ${target}` : ''}`}
                  accessibilityState={{ disabled: completed }} disabled={completed}
                  style={styles.button} onPress={event => { event.stopPropagation(); increment(); }}>
                  <Text style={meta}>
                    {completed ? `Complete · ${count} / ${target}` : free ? 'Tap to count' : `${count}${target ? ` / ${target}` : ''} · Tap to count`}
                  </Text>
                </Pressable>}
              </Pressable>
              {!!ayah && !displayedVerse && <Text style={meta} accessibilityLiveRegion="polite">Loading cited ayah…</Text>}
              {displayedVerse?.error && <DhikrTextButton label="Ayah unavailable · Try again"
                onPress={() => { setVerse(undefined); setAttempt(value => value + 1); }} />}
              {!!passage?.audio && <LearnAudio url={passage.audio} />}
            </ScrollView>
          </View>
          {!!passage && <>
            {selection.passages.length > 1 && <View style={styles.pagination}>
              <DhikrTextButton label="‹ Previous" onPress={() => goTo(index - 1)} disabled={index === 0} />
              <DhikrTextButton label="Next ›" onPress={() => goTo(index + 1)} disabled={index === selection.passages.length - 1} />
            </View>}
            <UnifiedBookDock controls={[
              { id: 'contents', label: 'Contents', onPress: () => setPanel('contents') },
              { id: 'source', label: 'Source', onPress: () => setPanel('source') },
              { id: 'save', label: 'Save', actionLabel: saved ? 'Remove bookmark' : 'Save supplication', selected: saved, onPress: toggleSave },
            ]} />
          </>}
        </>}
      </SafeAreaView>
    </SanctuarySurface>
  </Modal>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  button: { minHeight: 48, minWidth: 48, flexShrink: 1, paddingHorizontal: 8, paddingVertical: 8, justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 8, minHeight: 55 },
  bookmarkSpace: { paddingRight: 68, justifyContent: 'space-between' },
  headerTitle: { flex: 1, fontSize: 22 },
  stage: { flex: 1, marginHorizontal: 10, marginTop: 16 },
  canvas: { flexGrow: 1, paddingHorizontal: 17, paddingVertical: 24, justifyContent: 'center' },
  countSurface: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 12 },
  arabic: { fontSize: 29, lineHeight: 58, textAlign: 'center', writingDirection: 'rtl' },
  prose: { fontSize: 17, lineHeight: 27 },
  center: { textAlign: 'center' },
  meta: { fontSize: 12, lineHeight: 20, fontVariant: ['tabular-nums'], textAlign: 'center' },
  pagination: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  editorial: { width: '100%', maxWidth: 580, alignSelf: 'center', padding: 24, paddingBottom: 48, gap: 14 },
  contentsRow: { borderBottomWidth: sanctuaryStroke, minHeight: 48, justifyContent: 'center', paddingVertical: 10 },
});
