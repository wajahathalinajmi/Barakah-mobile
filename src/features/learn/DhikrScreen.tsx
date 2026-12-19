import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InlineSearch } from '@/features/sanctuary/InlineSearch';
import { SanctuarySurface } from '@/features/sanctuary/SanctuarySurface';
import { SilkBookmarkTick } from '@/features/sanctuary/SilkBookmarkRibbon';
import { sanctuaryStroke, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { SyncNotice } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { localDate } from '@/utils/dates';
import { duaLibrary, loadProphetAyah, searchDuas } from './library';
import { LearnAudioProvider } from './LearnAudio';
import { DhikrDayHistory } from './DhikrDayHistory';
import { DhikrReader, DhikrTextButton, type DhikrSelection } from './DhikrReader';
import { afterPrayerPassages, dailyPassages, dailyTitles, hisnPassages, propheticPassages, savedHisnEntries, type DailyMode, type DhikrPassage } from './dhikrReaderData';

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

export function DhikrScreen({ initialMode, onLibrary }: { initialMode?: DailyMode; onLibrary: () => void }) {
  return <LearnAudioProvider><DhikrIndex initialMode={initialMode} onLibrary={onLibrary} /></LearnAudioProvider>;
}

function DhikrIndex({ initialMode, onLibrary }: { initialMode?: DailyMode; onLibrary: () => void }) {
  const { state } = useApp();
  const theme = useSanctuaryTheme();
  const [propheticText, setPropheticText] = useState<Record<string, DhikrPassage>>({});
  const [searchingProphetic, setSearchingProphetic] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [tab, setTab] = useState<Tab>('daily');
  const [search, setSearch] = useState('');
  const [chapter, setChapter] = useState<string>();
  const [history, setHistory] = useState(false);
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

  const row = (key: string, title: string, onPress: () => void, detail?: string, saved = false) =>
    <Pressable key={key} accessibilityRole="button" accessibilityLabel={detail ? `${title}, ${detail}` : title}
      onPress={onPress} style={[styles.row, { borderColor: theme.hairline }]}>
      <View style={styles.fill}>
        <Text style={[typography.editorial, styles.rowTitle, { color: theme.ink }]} numberOfLines={3}>{title}</Text>
        {!!detail && <Text style={[typography.ui, styles.detail, { color: theme.secondary }]}>{detail}</Text>}
      </View>
      {saved && <SilkBookmarkTick />}
      <Text accessible={false} style={{ color: theme.action }}>›</Text>
    </Pressable>;

  const dailyRows = (['morning', 'evening'] as const).flatMap(mode => {
    const passages = dailyPassages[mode];
    if (tab !== 'saved' && dailyTitles[mode].toLocaleLowerCase().includes(query)) return [row(mode, dailyTitles[mode], () => openDaily(mode), `${done(mode)} / ${passages.length}`)];
    return passages.flatMap((passage, index) =>
      (tab !== 'saved' || marked.has(passage.id)) && matches(passage, query)
        ? [row(passage.id, passage.label, () => open(dailyTitles[mode], passages, index), dailyTitles[mode], marked.has(passage.id))] : []);
  });

  const hisnRows = !query && tab !== 'saved' && tab !== 'hisn' ? [] : tab === 'saved'
    ? savedHisnEntries(marked).filter(entry => !query || entry.title.toLocaleLowerCase().includes(query)
      || hisnPassages(entry).some(item => marked.has(item.id) && matches(item, query)))
      .flatMap(entry => {
        const passages = hisnPassages(entry);
        return passages.flatMap((passage, index) => marked.has(passage.id)
          ? [row(passage.id, passage.label, () => open(entry.title, passages, index), entry.title, true)] : []);
      })
    : query || chapter
      ? (query ? searchDuas(query) : duaLibrary.entries.filter(entry => entry.chapterId === chapter)).map(entry =>
        row(entry.id, entry.title, () => open(entry.title, hisnPassages(entry)), `Hisn al-Muslim${entry.sourceReference ? ` · ${entry.sourceReference}` : ''}`))
      : duaLibrary.chapters.map(item => row(item.id, item.title, () => setChapter(item.id), `${item.entryCount} entries`));

  const propheticRows = propheticPassages.flatMap(group => {
    if (!query && tab !== 'saved') return [row(group.id, group.title, () => open(group.title, group.passages))];
    return group.passages.flatMap((passage, index) =>
      (tab !== 'saved' || marked.has(passage.id)) && (group.title.toLocaleLowerCase().includes(query) || matches(propheticText[passage.id] ?? passage, query) || propheticText[passage.id]?.translation?.toLocaleLowerCase().includes(query))
        ? [row(passage.id, passage.label, () => open(group.title, group.passages, index), group.title, marked.has(passage.id))] : []);
  });

  const openFree = () => {
    setReaderDate(date);
    setSelection({ title: 'Free Tasbih', passages: [], free: true, index: 0 });
  };
  const dailyExtras = [
    !query || 'after prayer'.includes(query)
      ? row('after-prayer', 'After Prayer', () => open('After Prayer', afterPrayerPassages), 'Hisn al-Muslim') : null,
    !query || 'free tasbih unguided counting'.includes(query)
      ? row('free', 'Free Tasbih', openFree, 'Unguided counting') : null,
  ].filter(item => item !== null);
  const rows = tab === 'saved' ? [...dailyRows, ...hisnRows, ...propheticRows]
    : query ? [...dailyRows, ...dailyExtras, ...hisnRows, ...propheticRows]
      : tab === 'hisn' ? hisnRows : tab === 'prophetic' ? propheticRows : [...dailyRows, ...dailyExtras];

  return <SanctuarySurface>
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.fill}>
      <SyncNotice archival />
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[typography.editorial, styles.title, { color: theme.ink }]}>Dhikr</Text>
        <DhikrTextButton label="Library" onPress={onLibrary} />
      </View>
      <View style={styles.ingress}>
        <InlineSearch label="Search adhkar and duas" placeholder="Search adhkar, duas, moments…" value={search}
          onChangeText={value => { setSearch(value); setChapter(undefined); setHistory(false); }} />
        {!query && <Pressable accessibilityRole="button" onPress={() => openDaily(current)}
          accessibilityLabel={`Continue ${dailyTitles[current]}, ${done(current)} of ${dailyPassages[current].length} complete`}
          style={[styles.opener, { borderColor: theme.hairline }]}>
          <View style={[styles.dot, { backgroundColor: theme.gold }]} />
          <Text style={[typography.editorial, styles.openerTitle, { color: theme.action }]}>{dailyTitles[current]}</Text>
          <Text style={[typography.ui, styles.detail, { color: theme.secondary }]}>{done(current)} / {dailyPassages[current].length}</Text>
          <Text accessible={false} style={{ color: theme.action }}>→</Text>
        </Pressable>}
        <View accessibilityRole="tablist" style={styles.tabs}>
          {tabs.map(item => <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: tab === item.id }}
            onPress={() => { setTab(item.id); setSearch(''); setChapter(undefined); setHistory(false); }}
            style={[styles.tab, { borderColor: tab === item.id ? theme.action : theme.hairline }]}>
            <Text style={[typography.ui, styles.tabText, { color: tab === item.id ? theme.action : theme.secondary }]}>{item.label}</Text>
          </Pressable>)}
        </View>
      </View>
      <ScrollView key={`${tab}:${chapter ?? ''}:${history}`} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.list}>
        {!!chapter && <DhikrTextButton label="← All chapters" onPress={() => setChapter(undefined)} />}
        {history ? <>
          <DhikrTextButton label="← Daily" onPress={() => setHistory(false)} />
          <DhikrDayHistory />
        </> : <>
          {rows}
          {tab === 'daily' && !query && row('history', 'Dhikr history', () => setHistory(true))}
          {!rows.length && <Text style={[typography.editorial, styles.empty, { color: theme.secondary }]}>
            {searchingProphetic ? 'Searching cited ayahs…' : tab === 'saved' && !query ? 'Saved passages will appear here.' : 'No matching passages.'}
          </Text>}
        </>}
      </ScrollView>
      {!!selection && <DhikrReader selection={selection} date={readerDate} onClose={() => setSelection(undefined)} />}
    </SafeAreaView>
  </SanctuarySurface>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingHorizontal: 23, paddingTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 40, lineHeight: 52 },
  ingress: { paddingHorizontal: 24 },
  opener: { minHeight: 55, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: sanctuaryStroke },
  openerTitle: { fontSize: 19, flex: 1 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  detail: { fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] },
  tabs: { flexDirection: 'row', marginTop: 4 },
  tab: { minHeight: 48, paddingHorizontal: 3, paddingVertical: 6, flex: 1, alignItems: 'center', justifyContent: 'center', borderBottomWidth: sanctuaryStroke },
  tabText: { fontSize: 12, textAlign: 'center' },
  list: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 32 },
  row: { minHeight: 57, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: sanctuaryStroke },
  rowTitle: { fontSize: 20, lineHeight: 25 },
  empty: { marginTop: 25, fontSize: 17 },
});
