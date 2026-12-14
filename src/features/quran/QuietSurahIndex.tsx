import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArchivalSurface } from '@/features/sanctuary/ArchivalSurface';
import { SilkBookmarkTick } from '@/features/sanctuary/SilkBookmarkRibbon';
import { VectorIcon } from '@/features/sanctuary/VectorIcon';
import { sanctuaryThemes, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import type { QuranChapter } from '@/services/quranChapters';
import type { TrackerState } from '@/types/tracker';
import { quietIndexTokens } from './quietIndexTokens';
import { rankSurahs } from './surahSearch';

type Bookmarks = TrackerState['quran']['bookmarks'];
type Progress = TrackerState['quran']['progress'];
type IndexView = 'Surah' | 'Juz' | 'Saved';
type IndexRow = {
  key: string; number: number; name: string; arabic?: string;
  saved: boolean; ayah?: number; page?: number; onPress: () => void;
};

function normalize(value: string) {
  return value.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu, '');
}

function filterChapters(chapters: QuranChapter[], query: string) {
  const needle = normalize(query);
  if (!query.trim()) return chapters;
  if (!needle) return [];
  const exact = /^\d+$/.test(needle)
    ? chapters.filter(chapter => chapter.number === Number(needle))
    : chapters.filter(chapter => [chapter.name, chapter.englishName, chapter.englishNameTranslation]
      .some(label => normalize(label).includes(needle)));
  return exact.length ? exact : rankSurahs(chapters, query);
}

export function QuietSurahIndex({
  chapters, bookmarks, progress, loading = false, error, opening = false,
  onRetry, onSurah, onJuz, onBookmark, onContinue,
}: {
  chapters: QuranChapter[]; bookmarks: Bookmarks; progress: Progress;
  loading?: boolean; error?: string; opening?: boolean; onRetry?: () => void;
  onSurah: (chapter: QuranChapter) => void; onJuz: (juz: number) => void;
  onBookmark: (bookmark: Bookmarks[number]) => void; onContinue: () => void;
}) {
  const theme = useSanctuaryTheme();
  const paper = quietIndexTokens[theme === sanctuaryThemes.light ? 'light' : 'dark'];
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<IndexView>('Surah');
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const list = useRef<FlatList<IndexRow>>(null);
  const [listCenterY, setListCenterY] = useState<number>();
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const byNumber = useMemo(() => new Map(chapters.map(chapter => [chapter.number, chapter])), [chapters]);
  const savedSurahs = useMemo(() => new Set(bookmarks.map(bookmark => bookmark.surahId)), [bookmarks]);
  const rows: IndexRow[] = view === 'Surah'
    ? filterChapters(chapters, query).map(chapter => ({
      key: String(chapter.number), number: chapter.number, name: chapter.englishName, arabic: chapter.name,
      saved: savedSurahs.has(chapter.number), onPress: () => onSurah(chapter),
    }))
    : view === 'Saved'
      ? bookmarks.filter(bookmark => {
        const needle = normalize(query);
        const chapter = byNumber.get(bookmark.surahId);
        return !query.trim() || !!needle && [bookmark.surahName, chapter?.name, chapter?.englishName,
          chapter?.englishNameTranslation, String(bookmark.surahId)].some(label => label && normalize(label).includes(needle));
      }).map(bookmark => ({
        key: `${bookmark.surahId}:${bookmark.ayah}`, number: bookmark.surahId,
        name: byNumber.get(bookmark.surahId)?.englishName ?? bookmark.surahName,
        arabic: byNumber.get(bookmark.surahId)?.name, saved: true, ayah: bookmark.ayah,
        page: typeof bookmark.page === 'number' && Number.isInteger(bookmark.page)
          && bookmark.page >= 1 && bookmark.page <= 604 ? bookmark.page : undefined,
        onPress: () => onBookmark(bookmark),
      }))
      : Array.from({ length: 30 }, (_, i) => i + 1)
        .filter(juz => !query.trim() || /^\d+$/.test(query.trim().replace(/^juz\s*/i, ''))
          && juz === Number(query.trim().replace(/^juz\s*/i, '')))
        .map(juz => ({ key: String(juz), number: juz, name: `Juz ${juz}`, saved: false, onPress: () => onJuz(juz) }));

  function open(action: () => void) {
    if (opening) return;
    Keyboard.dismiss();
    action();
  }

  function changeQuery(value: string) {
    setQuery(value);
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }

  return <ArchivalSurface paper={paper} grain={82} ambientCenterY={listCenterY}>
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }} testID="quiet-surah-index">
      <View style={{ paddingHorizontal: 24, paddingTop: Math.max(10, 54 - insets.top) }}>
        {/* ref: .page-title, x24 y54, Newsreader 28/33.6/-0.28 */}
        <Text accessibilityRole="header" style={[typography.editorial, {
          color: paper.ink, fontSize: 28, lineHeight: 33.6, letterSpacing: -0.28, includeFontPadding: false,
        }]}>Quran</Text>
        {/* ref: .search-field-wrap, inset rule within a 48dp focus target */}
        <View style={{ marginTop: 7, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <VectorIcon name="search" size={16} color={focused ? theme.action : theme.secondary} />
          <TextInput ref={input} accessibilityLabel={view === 'Juz' ? 'Search Juz by number' : 'Search Surahs'}
            placeholder={view === 'Juz' ? 'Search Juz by number…' : 'Search Surah, number, or meaning...'}
            placeholderTextColor={theme.secondary} selectionColor={theme.action} underlineColorAndroid="transparent"
            value={query} onChangeText={changeQuery} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            returnKeyType="search" autoCorrect={false} autoCapitalize="none"
            onSubmitEditing={() => { if (rows[0]) open(rows[0].onPress); }}
            style={[typography.ui, { flex: 1, minHeight: 48, minWidth: 0, padding: 0,
              color: paper.ink, fontSize: 13.5, lineHeight: 17, includeFontPadding: false }]} />
          {!!query && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => {
            changeQuery(''); input.current?.focus();
          }} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[typography.ui, { color: theme.action }]}>×</Text>
          </Pressable>}
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 6,
            height: 1, backgroundColor: focused ? theme.action : paper.hairline }} />
        </View>
        {/* ref: .resume-line, 14.5dp with a 48dp target */}
        <Pressable accessibilityRole="button" accessibilityLabel={progress
          ? `Continue ${progress.surahName}, ayah ${progress.ayah}` : 'Continue reading'}
          disabled={opening} onPress={() => open(onContinue)}
          style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 1 }}>
          <View style={{ width: 4.5, height: 4.5, borderRadius: 3, backgroundColor: paper.gold }} />
          <Text style={[typography.editorialItalic, { color: theme.secondary, fontSize: 14.5, lineHeight: 18 }]}>Continue —</Text>
          <Text numberOfLines={1} style={[typography.ui, { color: paper.ink, fontSize: 14.5, lineHeight: 18, flex: 1 }]}>
            {progress ? `${progress.surahName} · ${progress.ayah}` : 'Reading'}
          </Text>
          <Text style={[typography.ui, { color: theme.secondary, fontSize: 14 }]}>→</Text>
        </Pressable>
        {/* ref: .mode-tab, labels at x24/88/136 with 48dp touch targets */}
        <View accessibilityRole="tablist" style={{ flexDirection: 'row' }}>
          {(['Surah', 'Juz', 'Saved'] as const).map((tab, index) =>
            <Pressable key={tab} accessibilityRole="tab" accessibilityState={{ selected: tab === view }}
              onPress={() => { setView(tab); changeQuery(''); }}
              style={{ minWidth: index === 0 ? 64 : 48, minHeight: 48, paddingTop: 5 }}>
              <Text style={[typography.ui, { color: tab === view ? theme.action : paper.inkMuted,
                fontSize: 13, lineHeight: 17, fontWeight: '500', letterSpacing: 0.52, includeFontPadding: false }]}>{tab}</Text>
            </Pressable>)}
        </View>
      </View>
      {opening && <ActivityIndicator color={theme.action} accessibilityLabel="Opening Quran reader" />}
      {!!error && <Pressable onPress={onRetry} disabled={!onRetry} accessibilityRole={onRetry ? 'button' : undefined}
        style={{ minHeight: 48, justifyContent: 'center', marginHorizontal: 24 }}>
        <Text accessibilityLiveRegion="polite" style={[typography.ui, { color: theme.error }]}>{error}{onRetry ? ' Try again' : ''}</Text>
      </Pressable>}
      <FlatList ref={list} data={rows} keyExtractor={item => item.key} keyboardShouldPersistTaps="handled"
        onLayout={({ nativeEvent: { layout } }) => {
          if (layout.height > 0) setListCenterY(layout.y + layout.height / 2);
        }}
        showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 24, paddingRight: 28, paddingBottom: 34 }}
        ListEmptyComponent={view === 'Surah' && loading
          ? <ActivityIndicator color={theme.action} accessibilityLabel="Loading Surahs" />
          : !error ? <Text accessibilityLiveRegion="polite" style={[typography.ui, { color: theme.secondary }]}>
            {query.trim() ? 'No matching results.' : 'No bookmarked ayahs yet.'}
          </Text> : undefined}
        renderItem={({ item }) => <Pressable accessibilityRole="button"
          accessibilityLabel={`${item.name}${item.ayah ? `, ayah ${item.ayah}` : ''}${item.saved ? ', bookmarked' : ''}`}
          disabled={opening} onPress={() => open(item.onPress)}
          // ref: .toc-row and .toc-arabic, 17dp insets and 28.6dp line height.
          style={{ minHeight: 62.6, paddingVertical: 17, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[typography.ui, { width: 30, color: theme.secondary, fontSize: 13, lineHeight: 17, includeFontPadding: false }]}>
              {item.number}
            </Text>
            <View style={{ flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text numberOfLines={1} style={[typography.ui, { flexShrink: 1, color: paper.ink, fontSize: 16,
                lineHeight: 21, fontWeight: '500', includeFontPadding: false }]}>
                {item.name}
                {!!item.ayah && <Text style={{ color: theme.secondary, fontSize: 13, fontWeight: '400' }}> · Ayah {item.ayah}{item.page ? ` · p.${item.page}` : ''}</Text>}
              </Text>
              {item.saved && <View accessible={false} importantForAccessibility="no-hide-descendants">
                <SilkBookmarkTick color={paper.gold} />
              </View>}
            </View>
          </View>
          {!!item.arabic && <Text accessibilityLanguage="ar" numberOfLines={1} style={[typography.arabic, {
            color: paper.arabic, fontSize: 22, lineHeight: 28.6, includeFontPadding: false, maxWidth: '42%',
          }]}>{item.arabic}</Text>}
        </Pressable>} />
    </SafeAreaView>
  </ArchivalSurface>;
}
