import React, { useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { useQuranColors as useColors } from './useQuranColors';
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
  const raised = c.dark ? '#263329' : '#F1F3ED';
  return <View style={{ borderWidth: 1, borderColor: c.dark ? '#2B372E' : c.line, borderRadius: 9, backgroundColor: c.panel, padding: 12, gap: 12, marginBottom: 15, zIndex: 20 }}>
    <View style={{ zIndex: 30 }}>
      <View style={{ height: 40, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, borderWidth: 1, borderRadius: 7, borderColor: c.dark ? '#354238' : '#E5E8E1', backgroundColor: c.dark ? '#1B251E' : '#FFFFFF' }}>
        <Text accessibilityElementsHidden style={{ color: c.dark ? '#B1BCAE' : '#94A08E', fontSize: 15 }}>⌕</Text>
        <TextInput accessibilityLabel="Search surahs by English name" accessibilityRole="search" value={query} onChangeText={onQuery} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} placeholder="Find a surah…" placeholderTextColor={c.dark ? '#849187' : '#8B9389'} autoCapitalize="none" autoCorrect={false} returnKeyType="search" onSubmitEditing={() => { if (suggestions[0]) { onSurah(suggestions[0]); Keyboard.dismiss(); } }} style={{ flex: 1, height: 38, padding: 0, fontSize: 11, fontFamily: 'QuranBody', color: c.text, textAlign: 'left', writingDirection: 'ltr' }} />
      </View>
      {showResults && <View style={{ position: 'absolute', left: 0, right: 0, top: 46, padding: 5, borderWidth: 1, borderRadius: 9, borderColor: c.dark ? '#354238' : '#E2E7DD', backgroundColor: c.panel, elevation: 12, zIndex: 40 }}>
        {suggestions.length ? suggestions.slice(0, 5).map((item) => <Pressable accessibilityRole="button" accessibilityLabel={`${item.number}. ${item.englishName}, ${item.englishNameTranslation}`} key={item.number} onPress={() => { onSurah(item); setFocused(false); Keyboard.dismiss(); }} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 9, borderRadius: 6 }}>
          <View style={{ width: 34, height: 34, backgroundColor: c.dark ? '#2B382E' : '#EAF0E4', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700', color: c.dark ? '#C8D7B9' : '#597253' }}>{String(item.number).padStart(3, '0')}</Text></View>
          <View style={{ flex: 1 }}><Text style={{ fontFamily: 'QuranHeading', fontSize: 11, fontWeight: '700', color: c.text }}>{item.englishName}</Text><Text style={{ fontFamily: 'QuranBody', fontSize: 9, color: c.muted, marginTop: 3 }}>{item.englishNameTranslation}</Text></View>
          <Text style={{ fontFamily: 'QuranArabic', fontSize: 18, color: c.dark ? '#C6D2AA' : '#637A5D', writingDirection: 'rtl' }}>{item.name}</Text>
        </Pressable>) : <Text style={{ color: c.muted, padding: 12, fontSize: 10, fontFamily: 'QuranBody' }}>No close matches. Try another spelling.</Text>}
      </View>}
    </View>
    <View style={{ flexDirection: 'row', alignSelf: 'flex-start', backgroundColor: raised, padding: 3, borderRadius: 8 }}>
      {(['mushaf', 'verse'] as const).map((item) => <Pressable accessibilityRole="tab" accessibilityState={{ selected: mode === item }} key={item} hitSlop={{ top: 5, bottom: 5 }} onPress={() => onMode(item)} style={{ paddingHorizontal: 8, paddingVertical: 8, borderRadius: 6, backgroundColor: mode === item ? (c.dark ? '#354538' : '#FFFFFF') : 'transparent' }}><Text style={{ fontFamily: 'QuranBody', fontSize: 10, fontWeight: '600', color: mode === item ? (c.dark ? '#E3ECDF' : '#274A3B') : (c.dark ? '#C2D1B7' : '#7D867B') }}>{item === 'mushaf' ? 'Mushaf pages' : 'Verse by verse'}</Text></Pressable>)}
    </View>
    {mode === 'mushaf' ? <View style={{ gap: 5 }}><Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 10 }}>Script</Text><QuranSelect label="Mushaf script" value={script} options={[{ value: 'uthmani', label: 'Uthmani Mushaf' }, { value: 'tajweed', label: 'Tajweed color-coded' }]} onChange={(value) => onScript(value as 'uthmani' | 'tajweed')} /></View>
      : <Pressable accessibilityRole="switch" accessibilityState={{ checked: tajweed }} onPress={onTajweed} style={{ minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderRadius: 7, borderColor: tajweed ? (c.dark ? '#879D6E' : '#71895F') : c.line, backgroundColor: tajweed ? (c.dark ? '#39472D' : '#EAF0DF') : (c.dark ? '#263329' : '#F3F5EF') }}><Text style={{ color: tajweed ? (c.dark ? '#E1EBD3' : '#34513D') : c.accent, fontFamily: 'QuranBody', fontSize: 11, fontWeight: '600' }}>۞ Show Tajweed rules</Text></Pressable>}
    {onTextScale&&<View style={{flexDirection:'row',gap:12,alignItems:'center'}}><Text style={{fontFamily:'QuranBody',fontSize:12,color:c.text,flex:1}}>Arabic text size</Text>{[-.1,.1].map(delta=><Pressable key={delta} accessibilityRole="button" accessibilityLabel={delta<0?'Smaller Arabic text':'Larger Arabic text'} onPress={()=>onTextScale(Math.round(Math.max(.8,Math.min(1.4,textScale+delta))*10)/10)} style={{minWidth:48,minHeight:48,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:c.line,borderRadius:7}}><Text style={{color:c.text,fontSize:18}}>{delta<0?'−':'+'}</Text></Pressable>)}</View>}
  </View>;
}
