import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InlineSearch } from '@/features/sanctuary/InlineSearch';
import { SanctuarySurface } from '@/features/sanctuary/SanctuarySurface';
import { SilkBookmarkTick } from '@/features/sanctuary/SilkBookmarkRibbon';
import { typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { SyncNotice } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { localDate } from '@/utils/dates';
import { duaLibrary, loadProphetAyah, searchDuas } from './library';
import { LearnAudioProvider } from './LearnAudio';
import { DhikrReader, DhikrTextButton, type DhikrSelection } from './DhikrReader';
import { afterPrayerPassages, dailyPassages, dailyTitles, freePassage, hisnPassages, propheticPassages, savedHisnEntries, type DailyMode, type DhikrPassage } from './dhikrReaderData';

const tabs = [
  { id: 'daily', label: 'Daily' },
  { id: 'hisn', label: 'Hisnul Muslim' },
  { id: 'prophetic', label: 'Prophetic' },
  { id: 'saved', label: 'Saved' },
] as const;
type Tab = typeof tabs[number]['id'];

function matches(passage: DhikrPassage, query: string) {
  return [passage.label, passage.arabic, passage.transliteration, passage.context, ...passage.source]
    .some(value => value?.toLocaleLowerCase().includes(query));
}

export function DhikrScreen({ initialMode, sharedSurface }: { initialMode?: DailyMode; sharedSurface?: boolean }) {
  return <LearnAudioProvider><DhikrIndex initialMode={initialMode} sharedSurface={sharedSurface} /></LearnAudioProvider>;
}

function DhikrIndex({ initialMode, sharedSurface }: { initialMode?: DailyMode; sharedSurface?: boolean }) {
  const { state } = useApp();
  const theme = useSanctuaryTheme();
  const [propheticText, setPropheticText] = useState<Record<string, DhikrPassage>>({});
  const [searchingProphetic, setSearchingProphetic] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [tab, setTab] = useState<Tab>('daily');
  const [search, setSearch] = useState('');
  const [chapter, setChapter] = useState<string>();
  const [selection, setSelection] = useState<DhikrSelection | undefined>(() =>
    initialMode ? { title: dailyTitles[initialMode], passages: dailyPassages[initialMode], index: 0 } : undefined);
  const [readerDate, setReaderDate] = useState(() => localDate());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  useEffect(() => {
    const ticker = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(ticker);
  }, []);

  const date = localDate(now);
  const current: DailyMode = now.getHours() < 12 ? 'morning' : 'evening';
  const query = search.trim().toLocaleLowerCase();
  const searching = !!query;
  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const passages = propheticPassages.flatMap(group => group.passages as readonly DhikrPassage[])
      .filter(passage => !!passage.ayah);
    setSearchingProphetic(true);
    let cursor = 0;
    async function load() {
      while (cursor < passages.length && !controller.signal.aborted) {
        const passage = passages[cursor++];
        try {
          const verse = await loadProphetAyah(passage.ayah!, controller.signal);
          if (!controller.signal.aborted) setPropheticText(previous => ({
            ...previous, [passage.id]: { ...passage, arabic: verse.arabic, translation: verse.meaning },
          }));
        } catch {
          // The cited passage remains available by name and reference.
        }
      }
    }
    void Promise.all(Array.from({ length: 4 }, load)).then(() => {
      if (!controller.signal.aborted) setSearchingProphetic(false);
    });
    return () => { controller.abort(); setSearchingProphetic(false); };
  }, [searching]);

  const marked = new Set(state.savedDuaIds);
  const counts = state.adhkarCounts[date] ?? {};
  const done = (mode: DailyMode) => dailyPassages[mode].filter(item =>
    item.target && (counts[item.countKey!] ?? 0) >= item.target).length;

  function open(title: string, passages: readonly DhikrPassage[], index = 0) {
    if (!passages.length) return;
    setReaderDate(date);
    setSelection({ title, passages, index });
  }

  function openDaily(mode: DailyMode) {
    const passages = dailyPassages[mode];
    const next = passages.findIndex(item => item.target && (counts[item.countKey!] ?? 0) < item.target);
    open(dailyTitles[mode], passages, Math.max(0, next));
  }

  const row = (key: string, title: string, onPress: () => void, detail?: string,
    saved = false, trailing?: string, preview?: string) =>
    <Pressable key={key} testID={saved ? "dhikr-saved-row" : undefined} accessibilityRole="button" accessibilityLabel={detail ? `${title}, ${detail}` : title}
      onPress={onPress} style={styles.row}>
      <View style={styles.rowLine}>
        {saved && <SilkBookmarkTick />}
        <Text style={[typography.ui, styles.rowTitle, saved && styles.savedTitle, { color: key === 'free' ? theme.goldPrimary : theme.ink }]} numberOfLines={1}>{title}</Text>
        {!!(saved ? detail : trailing) && <Text numberOfLines={1}
          style={[typography.ui, styles.trailing, trailing === '∞' && styles.glyph, { color: theme.inkMuted }]}>{saved ? detail : trailing}</Text>}
      </View>
      {!!(saved ? preview : detail) && <Text numberOfLines={2}
        style={[typography.editorialItalic, styles.subtitle, { color: theme.inkMuted }]}>{saved ? preview : detail}</Text>}
    </Pressable>;

  const dailyRows = (['evening', 'morning'] as const).flatMap(mode => {
    const passages = dailyPassages[mode];
    if (tab !== 'saved' && dailyTitles[mode].toLocaleLowerCase().includes(query)) return [row(mode, dailyTitles[mode], () => openDaily(mode), mode === 'morning' ? 'Dawn stillness & protection' : 'Unwinding into gratitude', false, String(passages.length))];
    return passages.flatMap((passage, index) =>
      (tab !== 'saved' || marked.has(passage.id)) && matches(passage, query)
        ? [row(passage.id, passage.transliteration || passage.label, () => open(dailyTitles[mode], passages, index), tab === 'saved' ? 'Daily Remembrance' : dailyTitles[mode], tab === 'saved', undefined, passage.translation)] : []);
  });

  const hisnRows = !query && tab !== 'saved' && tab !== 'hisn' ? [] : tab === 'saved'
    ? savedHisnEntries(marked).filter(entry => !query || entry.title.toLocaleLowerCase().includes(query)
      || hisnPassages(entry).some(item => marked.has(item.id) && matches(item, query)))
      .flatMap(entry => {
        const passages = hisnPassages(entry);
        return passages.flatMap((passage, index) => marked.has(passage.id)
          ? [row(passage.id, passage.label, () => open(entry.title, passages, index), entry.title, true, undefined, passage.translation)] : []);
      })
    : query || chapter
      ? (query ? searchDuas(query) : duaLibrary.entries.filter(entry => entry.chapterId === chapter)).map(entry =>
        row(entry.id, entry.title, () => open(entry.title, hisnPassages(entry)), `Hisn al-Muslim${entry.sourceReference ? ` · ${entry.sourceReference}` : ''}`))
      : duaLibrary.chapters.map(item => row(item.id, item.title, () => setChapter(item.id), `${item.entryCount} entries`));

  const propheticRows = propheticPassages.flatMap(group => {
    if (!query && tab !== 'saved') return [row(group.id, group.title, () => open(group.title, group.passages))];
    return group.passages.flatMap((passage, index) =>
      (tab !== 'saved' || marked.has(passage.id)) && (group.title.toLocaleLowerCase().includes(query) || matches(propheticText[passage.id] ?? passage, query) || propheticText[passage.id]?.translation?.toLocaleLowerCase().includes(query))
        ? [row(passage.id, passage.label, () => open(group.title, group.passages, index), group.title, tab === 'saved', undefined, (propheticText[passage.id] ?? passage as DhikrPassage).translation)] : []);
  });

  const openFree = () => {
    setReaderDate(date);
    setSelection({ title: 'Free Tasbih', passages: [], free: true, index: 0 });
  };
  const dailyExtras = [
    !query || 'after prayer'.includes(query)
      ? row('after-prayer', 'After Prayer', () => open('After Prayer', afterPrayerPassages), 'Tasbih, Tahmid & Takbir', false, String(afterPrayerPassages.length)) : null,
    !query || 'free tasbih unguided counting'.includes(query)
      ? row('free', 'Free Tasbih', openFree, 'Unguided counting', false, '∞') : null,
  ].filter(item => item !== null);
  const freeSaved = marked.has(freePassage.id) && matches(freePassage, query)
    ? [row(freePassage.id, freePassage.label, openFree, 'Daily Tasbih', true, undefined, freePassage.translation)] : [];
  const rows = tab === 'saved' ? [...dailyRows, ...hisnRows, ...propheticRows, ...freeSaved]
    : query ? [...dailyRows, ...dailyExtras, ...hisnRows, ...propheticRows]
      : tab === 'hisn' ? hisnRows : tab === 'prophetic' ? propheticRows : [...dailyRows, ...dailyExtras];

  const Surface = sharedSurface ? React.Fragment : SanctuarySurface;
  return <Surface>
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.fill}>
      <SyncNotice archival />
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[typography.editorial, styles.title, { color: theme.ink }]}>Dhikr</Text>
      </View>
      <View style={styles.ingress}>
        <InlineSearch muted label="Search adhkar and duas" placeholder="Search adhkar, duas, moments…" value={search}
          onChangeText={value => { setSearch(value); setChapter(undefined); }} />
        {!query && <Pressable accessibilityRole="button" onPress={() => openDaily(current)}
          accessibilityLabel={`Continue ${dailyTitles[current]}, ${done(current)} of ${dailyPassages[current].length} complete`}
          style={styles.opener}>
          <View style={[styles.dot, { backgroundColor: theme.gold }]} />
          <Text style={[typography.editorial, styles.openerTitle, { color: theme.inkPrimary }]}>{dailyTitles[current]}</Text>
          <Text style={[typography.ui, styles.detail, { color: theme.secondary }]}>· {done(current)} / {dailyPassages[current].length}</Text>
          <Text accessible={false} style={[typography.ui, styles.glyph, { color: theme.inkMuted, marginLeft: 'auto' }]}>→</Text>
        </Pressable>}
        <View accessibilityRole="tablist" style={styles.tabs}>
          {tabs.map(item => <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: tab === item.id }}
            onPress={() => { setTab(item.id); setSearch(''); setChapter(undefined); }}
            style={styles.tab}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[typography.ui, styles.tabText, { color: tab === item.id ? theme.goldPrimary : theme.inkMuted }]}>{item.label}</Text>
          </Pressable>)}
        </View>
      </View>
      <ScrollView key={`${tab}:${chapter ?? ''}`} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.list}>
        {!!chapter && <DhikrTextButton label="← All chapters" onPress={() => setChapter(undefined)} />}
        {rows}
          {!rows.length && <Text style={[typography.editorial, styles.empty, { color: theme.secondary }]}>
            {searchingProphetic ? 'Searching cited ayahs…' : tab === 'saved' && !query ? 'Saved passages will appear here.' : 'No matching passages.'}
          </Text>}
      </ScrollView>
      {!!selection && <DhikrReader selection={selection} date={readerDate} onClose={() => setSelection(undefined)} />}
    </SafeAreaView>
  </Surface>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingHorizontal: 24, paddingTop: 12 },
  title: { fontSize: 29, lineHeight: 34 },
  ingress: { paddingHorizontal: 24 },
  opener: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 7 },
  openerTitle: { fontSize: 17, flexShrink: 1 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  detail: { fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] },
  tabs: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tab: { minHeight: 48, minWidth: 48, flexShrink: 1, paddingEnd: 6, justifyContent: 'center' },
  tabText: { fontSize: 12, textAlign: 'left' },
  list: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 32 },
  row: { minHeight: 55, justifyContent: 'center', paddingVertical: 8, gap: 2 },
  rowLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  rowTitle: { flex: 1, minWidth: 0, fontSize: 15.5, lineHeight: 21 },
  savedTitle: { fontWeight: '500', marginRight: 12 },
  glyph: { fontSize: 16 },
  subtitle: { fontSize: 13, lineHeight: 17 },
  trailing: { maxWidth: '38%', flexShrink: 1, fontSize: 11, textAlign: 'right' },
  empty: { marginTop: 25, fontSize: 17 },
});
