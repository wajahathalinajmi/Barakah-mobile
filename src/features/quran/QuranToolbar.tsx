import { arabicTypography } from '@/theme/sanctuaryTokens';
import React, { useState } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';
import { useQuranColors as useColors } from './useQuranColors';
import { InlineSearch } from '@/features/sanctuary/InlineSearch';
import { sanctuaryStroke, typography } from '@/features/sanctuary/material';
import { QuranSelect } from './QuranSelect';

type Chapter = { number: number; name: string; englishName: string; englishNameTranslation: string };
export function QuranToolbar<T extends Chapter>({ query, onQuery, suggestions, onSurah, mode, onMode, script, onScript, tajweed, onTajweed, textScale=1, onTextScale }: {
  query: string; onQuery: (query: string) => void; suggestions: T[]; onSurah: (chapter: T) => void;
  mode: 'mushaf' | 'verse'; onMode: (mode: 'mushaf' | 'verse') => void;
  script: 'uthmani' | 'tajweed'; onScript: (script: 'uthmani' | 'tajweed') => void;
  tajweed: boolean; onTajweed: () => void; textScale?:number;onTextScale?:(value:number)=>void;
}) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  const showResults = focused && !!query.trim();
  function chooseChapter(chapter: T) {
    onSurah(chapter);
    setFocused(false);
    Keyboard.dismiss();
  }

  return <View style={{ gap: 12, marginBottom: 20 }}>
    <InlineSearch
      label="Search surahs by English name" placeholder="Find a surah…" value={query}
      onChangeText={onQuery} onFocusChange={setFocused}
      onSubmit={() => { if (suggestions[0]) chooseChapter(suggestions[0]); }}
    />
    {showResults && <View accessibilityLiveRegion="polite">
      {suggestions.length ? suggestions.slice(0, 5).map(item => (
        <Pressable key={item.number} accessibilityRole="button"
          accessibilityLabel={`${item.number}. ${item.englishName}, ${item.englishNameTranslation}`}
          onPress={() => chooseChapter(item)} style={({ pressed }) => ({
            minHeight: 52, minWidth: 48, flexDirection: 'row', alignItems: 'center',
            gap: 10, paddingVertical: 8, borderBottomWidth: sanctuaryStroke,
            borderColor: c.line, backgroundColor: pressed ? c.panel : 'transparent',
          })}>
          <Text style={{ fontFamily: typography.ui.fontFamily, color: c.muted }}>{String(item.number).padStart(3, '0')}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: typography.editorial.fontFamily, color: c.text }}>{item.englishName}</Text>
            <Text style={{ fontFamily: typography.ui.fontFamily, color: c.muted }}>{item.englishNameTranslation}</Text>
          </View>
          <Text style={{ ...arabicTypography, fontSize: 18, color: c.accent, writingDirection: 'rtl' }}>{item.name}</Text>
        </Pressable>
      )) : <Text style={{ color: c.muted, paddingVertical: 12, fontFamily: typography.ui.fontFamily }}>No close matches. Try another spelling.</Text>}
    </View>}
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {(['mushaf', 'verse'] as const).map(item => (
        <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: mode === item }}
          onPress={() => onMode(item)} style={{
            minHeight: 48, minWidth: 48, justifyContent: 'center', borderBottomWidth: sanctuaryStroke,
            borderBottomColor: mode === item ? c.accent : 'transparent',
          }}>
          <Text style={{ fontFamily: typography.ui.fontFamily, color: mode === item ? c.accent : c.muted }}>
            {item === 'mushaf' ? 'Mushaf pages' : 'Verse by verse'}
          </Text>
        </Pressable>
      ))}
    </View>
    {mode === 'mushaf' ? <View style={{ gap: 5 }}>
      <Text style={{ color: c.muted, fontFamily: typography.ui.fontFamily, fontSize: 12 }}>Script</Text>
      <QuranSelect label="Mushaf script" value={script}
        options={[{ value: 'uthmani', label: 'Uthmani Mushaf' }, { value: 'tajweed', label: 'Tajweed color-coded' }]}
        onChange={value => onScript(value as 'uthmani' | 'tajweed')} />
    </View> : <Pressable accessibilityRole="switch" accessibilityState={{ checked: tajweed }}
      onPress={onTajweed} style={{ minWidth: 48, minHeight: 48, alignSelf: 'flex-start', justifyContent: 'center' }}>
      <Text style={{ color: c.accent, fontFamily: typography.ui.fontFamily }}>{tajweed ? '✓ ' : ''}Show Tajweed rules</Text>
    </Pressable>}
    {onTextScale && <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
      <Text style={{ fontFamily: typography.ui.fontFamily, fontSize: 12, color: c.text, flex: 1 }}>Arabic text size</Text>
      {[-.1, .1].map(delta => (
        <Pressable key={delta} accessibilityRole="button" accessibilityLabel={delta < 0 ? 'Smaller Arabic text' : 'Larger Arabic text'}
          onPress={() => onTextScale(Math.round(Math.max(.8, Math.min(1.4, textScale + delta)) * 10) / 10)}
          style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: c.accent, fontSize: 18 }}>{delta < 0 ? '−' : '+'}</Text>
        </Pressable>
      ))}
    </View>}
  </View>;
}
