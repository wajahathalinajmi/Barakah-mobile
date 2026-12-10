import {stagingCurlEnabled} from '@/features/quran/immersive/stagingCurl';
import { loadReading, loadRecitation, loadJuzStart, quranJson } from '@/services/quranResources';
import { useFocusEffect } from 'expo-router';
import { AppState } from 'react-native';
import { useCallback } from 'react';
import { fetchQuranChapters } from '@/services/quranChapters';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, PanResponder, Pressable, Text, View } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Card, Label, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { useFonts } from 'expo-font';
import {verseWindow} from '@/features/quran/readerWindow';
import { rankSurahs } from '@/features/quran/surahSearch';
import { QuranToolbar } from '@/features/quran/QuranToolbar';
import { QuranAudioControls } from '@/features/quran/QuranAudioControls';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { QuranSelect } from '@/features/quran/QuranSelect';
import { QuranText, darkTajweedColor } from '@/features/quran/QuranText';
import type { TrackerState } from '@/types/tracker';
import { useQuranColors as useColors } from '@/features/quran/useQuranColors';
import { QuranTafsir } from '@/features/quran/QuranTafsir';
import { BackToTop, usePageScroll } from '@/components/ScrollTools';

type Surah = { number: number; name: string; englishName: string; englishNameTranslation: string; numberOfAyahs: number; revelationType: string };
type Ayah = { number: number; numberInSurah: number; text: string; juz: number; page: number; audio?: string; translation?: string; surah?: Surah; surahId?: number };
type ApiResult<T> = { code: number; data: T };

function pageRanges(ayahs: Ayah[]) {
  const ranges: { juz: number; surahId: number; surahName: string; first: number; last: number }[] = [];
  for (const ayah of ayahs) {
    const surahId = ayah.surah?.number ?? ayah.surahId ?? 0;
    const surahName = ayah.surah?.englishName ?? `Surah ${surahId}`;
    const current = ranges[ranges.length - 1];
    if (current && current.juz === ayah.juz && current.surahId === surahId) current.last = ayah.numberInSurah;
    else ranges.push({ juz: ayah.juz, surahId, surahName, first: ayah.numberInSurah, last: ayah.numberInSurah });
  }
  return ranges;
}

const API = 'https://api.alquran.cloud/v1';
const TAJWEED_KEY: [string, string][] = [
  ['#AAAAAA', 'Hamzat ul Wasl'], ['#AAAAAA', 'Silent'], ['#AAAAAA', 'Lam Shamsiyyah'],
  ['#537FFF', 'Normal prolongation'], ['#4050FF', 'Permissible prolongation'], ['#000EBC', 'Necessary prolongation'],
  ['#DD0008', 'Qalqalah'], ['#2144C1', 'Obligatory prolongation'], ['#D500B7', 'Ikhafa Shafawi'],
  ['#9400A8', 'Ikhafa'], ['#58B800', 'Idgham Shafawi'], ['#26BFFD', 'Iqlab'],
  ['#169777', 'Idgham with Ghunnah'], ['#169200', 'Idgham without Ghunnah'], ['#A1A1A1', 'Idgham Mutajanisayn'],
  ['#A1A1A1', 'Idgham Mutaqaribayn'], ['#FF7E1E', 'Ghunnah'],
];

const readJson=quranJson;

export default function QuranScreen() {
  return <QuranReading />;
}

export function QuranReading({ listen = false }: { listen?: boolean }) {
  const c = useColors();
  const router = useRouter();
  const { resume } = useLocalSearchParams<{resume?:string}>();
  const [fontsLoaded, fontError] = useFonts({
    QuranArabic: require('../../assets/fonts/NotoNaskhArabic.ttf'),
    QuranBody: require('../../assets/fonts/DMSans.ttf'),
    QuranHeading: require('../../assets/fonts/Manrope.ttf'),
  });
  const { state, updateState } = useApp();
  const [chapters, setChapters] = useState<Surah[]>([]);
  const [surahId, setSurahId] = useState(state.quran.lastSurah || 1);
  const [surah, setSurah] = useState<Surah | null>(null);
  const [verses, setVerses] = useState<Ayah[]>([]);
  const [pageAyahs, setPageAyahs] = useState<Ayah[]>([]);
  const [page, setPage] = useState(state.quran.page || 1);
  const [textScale,setTextScale]=useState(typeof state.quran.readerScale==='number'&&Number.isFinite(state.quran.readerScale)?Math.max(.8,Math.min(1.4,state.quran.readerScale)):1);
  const juzAbort=useRef<AbortController|null>(null);
  useEffect(()=>()=>juzAbort.current?.abort(),[]);
  const [query, setQuery] = useState('');
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState(() => state.quran.progress?.surahId === state.quran.lastSurah ? state.quran.progress.ayah : 0);
  const [verseStart,setVerseStart]=useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const [mode, setMode] = useState<'verse' | 'mushaf'>(listen ? 'verse' : state.quran.mode || 'verse');
  const [tajweed, setTajweed] = useState(Boolean(state.quran.tajweedEnabled));
  const [wordContext, setWordContext] = useState<{ key: string; word: string; index: number } | null>(null);
  const [script, setScript] = useState<'uthmani' | 'tajweed'>(state.quran.mushafScript || 'uthmani');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tafseerKey, setTafseerKey] = useState('');
  const [tafseerText, setTafseerText] = useState('');
  const [tafseerLoading, setTafseerLoading] = useState(false);
  const [readingWarning,setReadingWarning]=useState('');
  const [audioError,setAudioError]=useState('');
  const [audioUrls,setAudioUrls]=useState<Record<number,string>>({});
  const [tafsirError,setTafsirError]=useState('');
  const [tafsirRetry,setTafsirRetry]=useState(0);
  const [activeAudio, setActiveAudio] = useState('');
  const player = useAudioPlayer(null);
  const audioStatus = useAudioPlayerStatus(player);
  const listRef = useRef<FlatList<Ayah>>(null);
  const pageScroll = usePageScroll(listRef, mode);
  const window=verseWindow(verses.length,verseStart);
  const visibleVerses=verses.slice(window.start,window.end);
  const turnVerses=(start:number)=>{setSelectedAyah(0);setVerseStart(start);listRef.current?.scrollToOffset({offset:0,animated:false});};
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeAttempts = useRef(0);
  const surahSelectionRef = useRef(0);
  useEffect(() => { if (!resume) return; const q = state.quran; setMode(q.mode); setPage(q.page); setSurahId(q.progress?.surahId ?? q.lastSurah); setSelectedAyah(q.progress?.ayah ?? 0); setRetryKey(v => v + 1); }, [resume]);

  useEffect(() => {
    const controller = new AbortController();
    fetchQuranChapters(controller.signal).then(value=>{if(!controller.signal.aborted)setChapters(value);}).catch((e: Error) => {if(!controller.signal.aborted)setError(e.message);});
    return () => controller.abort();
  }, [retryKey]);

  useEffect(() => {
    if (mode !== 'verse' || !surahId) return;
    const controller = new AbortController();
    setLoading(true); setError(''); setSurah(null); setVerses([]);
    setReadingWarning('');
    loadReading(surahId,tajweed,controller.signal).then(result=>{
      if(controller.signal.aborted)return;
      setSurah(result.surah);setVerses(result.verses);setReadingWarning(result.warning);
      updateState(draft=>{draft.quran.lastSurah=surahId;});
    }).catch((e:Error)=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return () => controller.abort();
  }, [surahId, mode, tajweed, retryKey]);

  useEffect(() => {
    if (mode !== 'mushaf') return;
    const controller = new AbortController();
    const selection = surahSelectionRef.current;
    setLoading(true); setError(''); setPageAyahs([]);
    const edition = script === 'tajweed' ? 'quran-tajweed' : 'quran-uthmani';
    readJson<{ ayahs: Ayah[] }>(`${API}/page/${page}/${edition}`, controller.signal)
      .then((result) => {
        if (controller.signal.aborted || selection !== surahSelectionRef.current) return;
        if (!result.ayahs.length || result.ayahs.some((ayah) => !ayah.numberInSurah || !ayah.surah?.number)) throw new Error('The Mushaf page did not include valid surah and ayah metadata.');
        setPageAyahs(result.ayahs);
        const first = result.ayahs[0];
        setSurah(first.surah ?? null);
        setSurahId(first.surah!.number);
        updateState((draft) => {
          draft.quran.page = page;
          draft.quran.lastSurah = first.surah?.number ?? draft.quran.lastSurah;
          draft.quran.progress = { surahId: first.surah?.number ?? draft.quran.lastSurah, surahName: first.surah?.englishName ?? 'Qur’an', ayah: first.numberInSurah };
        });
      })
      .catch((e: Error) => { if (!controller.signal.aborted && selection === surahSelectionRef.current) setError(e.message); })
      .finally(() => { if (!controller.signal.aborted && selection === surahSelectionRef.current) setLoading(false); });
    return () => controller.abort();
  }, [mode, page, script, retryKey]);

  useEffect(() => {
    if (mode === 'mushaf' && !loading) listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [mode, page, loading]);

  useEffect(()=>{
    const controller=new AbortController();setAudioUrls({});setAudioError('');player.pause();setActiveAudio('');
    if(mode==='verse')void loadRecitation(surahId,controller.signal).then(value=>{if(!controller.signal.aborted)setAudioUrls(value);}).catch(()=>{if(!controller.signal.aborted)setAudioError('Recitation is unavailable. You can continue reading and retry the audio.');});
    return()=>controller.abort();
  },[mode,surahId,retryKey]);
  useFocusEffect(useCallback(()=>()=>{player.pause();},[player]));
  useEffect(()=>{const sub=AppState.addEventListener('change',value=>{if(value!=='active')player.pause();});return()=>sub.remove();},[player]);

  useEffect(() => { if (audioStatus.didJustFinish) setActiveAudio(''); }, [audioStatus.didJustFinish]);
  useEffect(() => {
    if (loading || mode !== 'verse' || selectedAyah < 1 || verses.length === 0 || !fontsLoaded) return;
    const target=verses.findIndex(ayah=>ayah.numberInSurah===selectedAyah);
    if(target<0){setSelectedAyah(0);return;}
    if(verseStart!==target){setVerseStart(target);return;}
    resumeAttempts.current=0;
    resumeTimer.current=setTimeout(()=>{listRef.current?.scrollToIndex({index:0,animated:false,viewPosition:0});setSelectedAyah(0);},250);
    return()=>{if(resumeTimer.current)clearTimeout(resumeTimer.current);};
  },[loading,mode,selectedAyah,verses,fontsLoaded,verseStart]);

  useEffect(() => () => { if (resumeTimer.current) clearTimeout(resumeTimer.current); }, [mode, surahId,verseStart]);

  useEffect(() => {
    if (!tafseerKey) return;
    const controller = new AbortController(); setTafseerLoading(true); setTafseerText(''); setTafsirError('');
    fetch(`https://api.qurancdn.com/api/qdc/tafsirs/169/by_ayah/${tafseerKey}?locale=en`, { signal: controller.signal })
      .then(async (response) => { if (!response.ok) throw new Error('Tafsir is unavailable.'); return response.json(); })
      .then((payload) => {
        const tafsir = payload?.tafsir;
        if (!tafsir?.text || (tafsir.verse_key && tafsir.verse_key !== tafseerKey)) throw new Error('The tafsir response did not match the selected ayah.');
        setTafseerText(String(tafsir.text).replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n\n').replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim());
      })
      .catch((e: Error) => { if (!controller.signal.aborted) setTafsirError(`Tafsir Ibn Kathir could not be loaded: ${e.message}`); })
      .finally(() => { if (!controller.signal.aborted) setTafseerLoading(false); });
    return () => controller.abort();
  }, [tafseerKey,tafsirRetry]);

  const suggestions = useMemo(() => rankSurahs(chapters, query), [query, chapters]);

  const playerPan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dx) > 40 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.2,
    onPanResponderRelease: (_event, gesture) => {
      if (Math.abs(gesture.dx) < 40) return;
      changePage(gesture.dx > 0 ? 1 : -1);
    },
  })).current;

  function changePage(delta: number) { juzAbort.current?.abort();surahSelectionRef.current++;setPage((previous) => Math.min(604, Math.max(1, previous + delta))); }
  function changeMode(next: 'verse' | 'mushaf') { if(next!==mode){juzAbort.current?.abort();surahSelectionRef.current++;if(next==='verse'){setVerseStart(0);setSelectedAyah(0);}} setMode(next); updateState((draft) => { draft.quran.mode = next; }); }

  function chooseSurah(item: Surah) {
    juzAbort.current?.abort();
    surahSelectionRef.current += 1;
    const selection = surahSelectionRef.current;
    setSelectedAyah(0);setVerseStart(0);setSurahId(item.number); setSurah(item); setQuery('');
    setShowBookmarks(false);
    if (mode === 'mushaf') {
      setLoading(true); setError(''); setPageAyahs([]);
      readJson<Surah & { ayahs: Ayah[] }>(`${API}/surah/${item.number}/quran-uthmani`)
        .then((result) => { if (selection !== surahSelectionRef.current) return; const firstPage = result.ayahs[0]?.page; if (!firstPage) throw new Error('This surah has no page metadata.'); if (firstPage === page) setRetryKey((value) => value + 1); else setPage(firstPage); updateState((draft) => { draft.quran.lastSurah = item.number; }); })
        .catch((e: Error) => { if (selection === surahSelectionRef.current) { setError(e.message); setLoading(false); } });
    } else updateState((draft) => { draft.quran.lastSurah = item.number; });
  }

  async function chooseJuz(juz:number){
    juzAbort.current?.abort();const controller=new AbortController();juzAbort.current=controller;const selection=++surahSelectionRef.current;setLoading(true);setError('');
    try{const first=await loadJuzStart(juz,controller.signal);if(controller.signal.aborted||selection!==surahSelectionRef.current)return;
      if(mode==='mushaf'){if(first.page===page)setRetryKey(v=>v+1);else setPage(first.page);}
      else{setSelectedAyah(first.numberInSurah);if(first.surah!.number===surahId)setLoading(false);else setSurahId(first.surah!.number);}
    }catch(e){if(!controller.signal.aborted){setLoading(false);setError(e instanceof Error?e.message:'Juz could not load.');}}
  }

  function openBookmark(item: TrackerState['quran']['bookmarks'][number]) {
    juzAbort.current?.abort();surahSelectionRef.current++;
    const chapter = chapters.find((entry) => entry.number === item.surahId);
    if (!chapter) { Alert.alert('Surah list unavailable', 'Reload the Quran screen and try again.'); return; }
    setMode('verse'); setShowBookmarks(false); setQuery(''); setSurahId(item.surahId); setSelectedAyah(item.ayah);
    updateState((draft) => { draft.quran.mode = 'verse'; draft.quran.lastSurah = item.surahId; });
  }

  function toggleBookmark(ayah: Ayah) {
    if (!surah) return;
    const existing = state.quran.bookmarks.some((item) => item.surahId === surah.number && item.ayah === ayah.numberInSurah);
    updateState((draft) => {
      draft.quran.bookmarks = existing
        ? draft.quran.bookmarks.filter((item) => !(item.surahId === surah.number && item.ayah === ayah.numberInSurah))
        : [...draft.quran.bookmarks, { surahId: surah.number, surahName: surah.englishName, ayah: ayah.numberInSurah, text: ayah.text }];
    });
  }

  function bookmark(ayah: Ayah) { return state.quran.bookmarks.some((item) => item.surahId === (ayah.surahId ?? surah?.number) && item.ayah === ayah.numberInSurah); }

  function play(ayah: Ayah) {
    const uri=audioUrls[ayah.numberInSurah]||ayah.audio;
    if(!uri)return Alert.alert('Recitation unavailable','Audio has not loaded for this ayah. Reading remains available.');
    try{if(activeAudio===uri){if(audioStatus.playing)player.pause();else player.play();return;}
      player.replace(uri);player.play();setActiveAudio(uri);setAudioError('');
    }catch{setAudioError('Recitation could not start. Check your connection and retry.');}
  }

  if (!fontsLoaded && !fontError) return <Screen scroll={false}><View style={styles.status}><ActivityIndicator color={c.accent} /></View></Screen>;

  const header = <View style={{ paddingHorizontal: 18, zIndex: 20 }}>
    <View style={{ height: 54, borderBottomWidth: 1, borderBottomColor: c.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 27 }}><Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700', letterSpacing: 1.2 }}>YOUR SPACE  /  QUR’AN</Text><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 10 }}>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text><Pressable accessibilityRole="button" accessibilityLabel="Go to Home" onPress={() => router.navigate('/(tabs)')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 7, borderWidth: 1, borderColor: c.line, backgroundColor: c.dark ? '#202B23' : '#FFFFFF' }}><Text style={{ color: c.accent }}>⌂</Text></Pressable></View></View>
    <View style={{ marginBottom: 20, gap: 7 }}>
      <Text style={{ color: c.dark ? '#A2AFA3' : '#9DA297', fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700', letterSpacing: 1.45 }}>READ, LISTEN, RETURN</Text>
      <Text accessibilityRole="header" style={{ color: c.text, fontFamily: 'QuranHeading', fontSize: 25, lineHeight: 32, fontWeight: '700', letterSpacing: -1.2 }}>The Qur’an<Text style={{ color: '#9EAA74' }}>.</Text></Text>
      <Text style={{ color: c.dark ? '#A5B1A6' : '#92998F', fontFamily: 'QuranBody', fontSize: 12, lineHeight: 18 }}>A quiet space for your recitation and reflection.</Text>
      {mode === 'verse' && <Pressable accessibilityRole="button" accessibilityState={{ expanded: showBookmarks }} onPress={() => setShowBookmarks((value) => !value)} style={{ alignSelf: 'flex-start', marginTop: 5, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 7, backgroundColor: c.dark ? '#263329' : '#F3F5EF' }}><Text style={{ color: c.accent, fontFamily: 'QuranBody', fontWeight: '600', fontSize: 11 }}>♡ Saved ayahs ({state.quran.bookmarks.length})</Text></Pressable>}
    </View>
    <QuranToolbar textScale={textScale} onTextScale={value=>{setTextScale(value);updateState(d=>{d.quran.readerScale=value;});}} query={query} onQuery={setQuery} suggestions={suggestions} onSurah={chooseSurah} mode={mode} onMode={changeMode} script={script} onScript={(next) => { setScript(next); updateState((draft) => { draft.quran.mushafScript = next; }); }} tajweed={tajweed} onTajweed={() => { const next = !tajweed; setTajweed(next); updateState((draft) => { draft.quran.tajweedEnabled = next; }); }} />
    {mode === 'verse' && tajweed && <View style={[styles.legendPanel, { backgroundColor: c.dark ? '#1C2820' : '#F8F9F5', borderColor: c.dark ? '#354238' : '#E3E8DC' }]}>
      <View style={styles.legendHeading}><Label style={{ color: c.text, fontFamily: 'QuranHeading', fontWeight: '700', fontSize: 10 }}>Tajweed color key</Label><Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9 }}>Verified color-coded text</Label></View>
      {TAJWEED_KEY.map(([color, label], index) => <View key={index} style={styles.legendItem}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.dark ? darkTajweedColor(color) : color }} /><Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9 }}>{label}</Label></View>)}
    </View>}
    {loading && <View style={styles.status}><ActivityIndicator color={c.accent} /><Label style={{ color: c.muted, marginTop: 8 }}>Loading verified Quran text…</Label></View>}
    <View style={{marginBottom:15}}><QuranSelect label="Jump to Juz" value="" options={[{value:'',label:'Jump to Juz'},...Array.from({length:30},(_,i)=>({value:String(i+1),label:`Juz ${i+1}`}))]} onChange={value=>{if(value)void chooseJuz(Number(value));}}/></View>
    {!!readingWarning&&!loading&&<Card><Label>{readingWarning}</Label><ReaderButton title="Retry meaning" onPress={()=>setRetryKey(v=>v+1)}/></Card>}
    {!!audioError&&<Card><Label>{audioError}</Label><ReaderButton title="Retry audio" onPress={()=>setRetryKey(v=>v+1)}/></Card>}
    {!!error && !loading && <Card><Label style={{ color: '#A54D3D' }}>{error}</Label><Pressable onPress={() => { setError(''); setRetryKey((value) => value + 1); }}><Label style={{ color: c.accent, marginTop: 9, fontWeight: '700' }}>Try again</Label></Pressable></Card>}
    {!loading && !error && surah && mode === 'verse' && <View style={[styles.surahHeader, { backgroundColor: c.panel, borderColor: c.line }]}><View style={[styles.surahOrnament, { backgroundColor: c.raised }]}><Text style={{ color: c.accent, fontSize: 20 }}>۞</Text></View><View style={{ flex: 1 }}><Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700', letterSpacing: 0.8 }}>SURAH {String(surah.number).padStart(3, '0')}</Label><Label style={{ fontFamily: 'QuranHeading', fontWeight: '700', fontSize: 16, marginTop: 3 }}>{surah.englishName}</Label><Label style={{ color: c.muted, fontFamily: 'QuranBody', marginTop: 4, fontSize: 10, lineHeight: 15 }}>{surah.englishNameTranslation} · {surah.numberOfAyahs} ayahs · {surah.revelationType}</Label></View><Text style={{ fontFamily: 'QuranArabic', fontSize: 19, color: c.accent, marginLeft: 5, maxWidth: 90, textAlign: 'right' }} accessibilityLanguage="ar">{surah.name}</Text></View>}
    {!loading && !error && mode === 'verse' && <Label style={{ fontFamily: 'QuranBody', color: c.muted, fontSize: 9, marginHorizontal: 2, marginTop: 2, marginBottom: 7 }}>Arabic text and Saheeh International meaning · Al Quran Cloud</Label>}
    {mode === 'verse' && showBookmarks && <View style={{ padding: 12, borderWidth: 1, borderColor: c.line, borderRadius: 9, backgroundColor: c.panel, marginBottom: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {state.quran.bookmarks.length ? state.quran.bookmarks.map((item) => <Pressable key={item.surahId + ':' + item.ayah} accessibilityRole="button" accessibilityLabel={item.surahName + ', ayah ' + item.ayah} onPress={() => openBookmark(item)} style={{ backgroundColor: c.raised, borderRadius: 6, padding: 9 }}><Label style={{ fontFamily: 'QuranBody', fontSize: 10, color: c.accent }}>{item.surahId}:{item.ayah} ↗</Label></Pressable>) : <Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 11 }}>No ayahs saved yet.</Label>}
    </View>}
    {mode === 'verse' && !loading && !error && <QuranAudioControls buffering={audioStatus.isBuffering} error={audioStatus.error} playing={audioStatus.playing} currentTime={audioStatus.currentTime || 0} duration={audioStatus.duration || 0} enabled={!!activeAudio} onToggle={() => { if (audioStatus.playing) player.pause(); else player.play(); }} onSeek={(seconds) => { void player.seekTo(seconds); }} />}
  </View>;

  const renderItem = ({ item, index }: { item: Ayah; index: number }) => <AyahCard textScale={textScale} first={index === 0} last={index === visibleVerses.length - 1} ayah={item as Ayah} tajweed={tajweed} c={c} wordContext={wordContext} bookmarked={bookmark(item as Ayah)} onBookmark={() => toggleBookmark(item as Ayah)} onAudio={() => play(item as Ayah)} onTafsir={() => setTafseerKey(`${surahId}:${(item as Ayah).numberInSurah}`)} onRead={() => updateState((draft) => { draft.quran.progress = { surahId, surahName: surah?.englishName ?? `Surah ${surahId}`, ayah: (item as Ayah).numberInSurah }; draft.quran.lastSurah = surahId; })} onWord={(index, word) => { const key = `${surahId}:${(item as Ayah).numberInSurah}`; setWordContext({ key, word, index }); updateState((draft) => { draft.quran.focus = { key, index }; }); }} />;

  const verseFooter = mode === 'verse' && !loading && !error ? <View style={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 18 }}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:14}}><ReaderButton title="Previous ayahs" disabled={!window.hasPrevious} onPress={()=>turnVerses(window.previous)}/><Label style={{fontSize:11,color:c.muted}}>Ayahs {window.start+1}–{window.end} of {verses.length}</Label><ReaderButton title="Next ayahs" disabled={!window.hasNext} onPress={()=>turnVerses(window.next)}/></View><Label style={{ fontFamily: 'QuranBody', color: c.muted, fontSize: 9, lineHeight: 15 }}>Translation: Saheeh International. Interpretive translations are meanings of the Qur’an, not the Arabic text.</Label></View> : null;

  const pageFooter = mode === 'mushaf' && !loading && !error && pageAyahs.length > 0 && <View style={{ paddingHorizontal: 18, paddingBottom: 26 }}>
    {stagingCurlEnabled()&&<ReaderButton title="Open page-curl reader" onPress={()=>router.push('../mushaf-reader')}/>}
    <View style={[styles.mushafPage, { backgroundColor: c.dark ? '#1D211B' : '#FFFEF9', borderColor: c.dark ? '#4B4939' : '#DED7C4' }]} {...playerPan.panHandlers}>
      <View style={[styles.paperInner, { borderColor: c.dark ? '#28291F' : '#F8F5EA' }]} pointerEvents="none" />
      <Text style={{ color: c.dark ? '#B8C39F' : '#718060', fontFamily: 'QuranArabic', fontSize: 11, lineHeight: 28, textAlign: 'center', paddingBottom: 9, marginBottom: 15, borderBottomWidth: 1, borderBottomColor: c.dark ? '#403F34' : '#E9E3D3' }}>{script === 'tajweed' ? 'Color-coded Tajweed edition' : 'الرَّسْمُ العُثْمَانِيّ'}</Text>
      <View style={{ backgroundColor: c.dark ? '#202B23' : '#F5F5ED', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 7, gap: 3, marginTop: -8, marginBottom: 13 }}>
        <Text style={{ color: c.dark ? '#C3CFAE' : '#78836B', fontFamily: 'QuranBody', fontSize: 8, lineHeight: 12, fontWeight: '600' }}>Juz {[...new Set(pageRanges(pageAyahs).map((range) => range.juz))].join(', ')}</Text>
        <Text style={{ color: c.dark ? '#C3CFAE' : '#78836B', fontFamily: 'QuranBody', fontSize: 8, lineHeight: 12, fontWeight: '600' }}>{pageRanges(pageAyahs).map((range) => range.surahName + ' · Ayahs ' + range.first + '–' + range.last).join('  /  ')}</Text>
      </View>
      <QuranText ayahs={pageAyahs} colored={script === 'tajweed'} dark={c.dark} scale={textScale} mushaf />
      <Text style={{ color: c.dark ? '#B8C39F' : '#8C9384', fontFamily: 'QuranBody', fontSize: 10, textAlign: 'center', marginTop: 20 }}>{page}</Text>
    </View>
    <View style={styles.pageControls}>
      <ReaderButton title="← Previous" disabled={page <= 1} onPress={() => changePage(-1)} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Label style={{ fontFamily: 'QuranBody', fontSize: 9, color: c.muted }}>Page</Label><QuranSelect compact label="Mushaf page" value={String(page)} options={Array.from({ length: 604 }, (_, index) => ({ value: String(index + 1), label: String(index + 1) }))} onChange={(value) => setPage(Number(value))} /><Label style={{ fontFamily: 'QuranBody', fontSize: 9, color: c.muted }}>of 604</Label></View>
      <ReaderButton title="Next →" disabled={page >= 604} onPress={() => changePage(1)} />
    </View>
  </View>;

  return <Screen scroll={false}>
    <FlatList
      ref={listRef}
      onScroll={pageScroll.onScroll}
      scrollEventThrottle={100}
      key={mode === 'verse' ? 'verse-' + verseStart : mode}
      data={mode === 'verse' ? visibleVerses : []}
      renderItem={renderItem}
      onScrollToIndexFailed={(info) => {
        listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
        if (resumeAttempts.current++ < 3) resumeTimer.current = setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, animated: false, viewPosition: 0.15 }), 180);
      }}
      keyExtractor={(item) => `ayah-${item.number}`}
      ListHeaderComponent={header}
      ListFooterComponent={pageFooter || verseFooter || undefined}
      contentContainerStyle={{ paddingBottom: 72 }}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={20}
      maxToRenderPerBatch={12}
      windowSize={9}
      removeClippedSubviews={false}
    />
    <BackToTop visible={pageScroll.showTop && !tafseerKey} onPress={pageScroll.top} />
    <QuranTafsir verseKey={tafseerKey} surahName={surah?.englishName} ayah={verses.find((item) => item.numberInSurah === Number(tafseerKey.split(':')[1]))} text={tafseerText} loading={tafseerLoading} error={tafsirError} onRetry={()=>setTafsirRetry(v=>v+1)} onClose={() => setTafseerKey('')} />
  </Screen>;
}

function AyahCard({ textScale, first, last, ayah, tajweed, c, wordContext, bookmarked, onBookmark, onAudio, onTafsir, onRead, onWord }: { textScale:number; first: boolean; last: boolean; ayah: Ayah; tajweed: boolean; c: ReturnType<typeof useColors>; wordContext: { key: string; word: string; index: number } | null; bookmarked: boolean; onBookmark: () => void; onAudio: () => void; onTafsir: () => void; onRead: () => void; onWord: (index: number, word: string) => void }) {
  const wordKey = (ayah.surahId ?? 0) + ':' + ayah.numberInSurah;
  return <View style={{ marginHorizontal: 18, paddingHorizontal: 12, paddingVertical: 13, backgroundColor: c.panel, borderColor: c.dark ? '#2B372E' : '#E5E8DC', borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderTopWidth: first ? 1 : 0, borderTopLeftRadius: first ? 11 : 0, borderTopRightRadius: first ? 11 : 0, borderBottomLeftRadius: last ? 11 : 0, borderBottomRightRadius: last ? 11 : 0 }}>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 }}>
      <View style={[styles.ayahNumber, { backgroundColor: c.dark ? '#263329' : '#F1F3ED', marginRight: 'auto' }]}><Text style={{ color: c.dark ? '#C2D1B7' : '#74816E', fontFamily: 'QuranBody', fontWeight: '700', fontSize: 9 }}>{wordKey}</Text></View>
      <ActionChip label="▶ Listen" onPress={onAudio} c={c} /><ActionChip label="▱ Tafsir" onPress={onTafsir} c={c} /><ActionChip label={bookmarked ? '♥ Saved' : '♡ Save'} onPress={onBookmark} c={c} /><ActionChip label="↗ Set last read" onPress={onRead} c={c} />
    </View>
    <QuranText scale={textScale} ayahs={[ayah]} colored={tajweed} dark={c.dark} focusedWord={wordContext?.key === wordKey ? wordContext.index : undefined} onWord={onWord} style={{ marginTop: 12, marginBottom: 14 }} />
    {!!ayah.translation && <Label style={{ fontFamily: 'QuranBody', fontSize: 12, lineHeight: 21, color: c.dark ? '#E0E9DF' : '#6F796F', textAlign: 'left', writingDirection: 'ltr' }}>{ayah.translation}</Label>}
    {wordContext?.key === wordKey && <View style={[styles.wordContext, { backgroundColor: c.dark ? '#263329' : '#F4F5EF' }]}><Label style={{ color: c.accent, fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700' }}>Word {wordContext.index + 1} selected</Label><Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9, lineHeight: 14, marginTop: 4 }}>Arabic word focus · the translation below is for the complete ayah.</Label></View>}
  </View>;
}

function ReaderButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  const c = useColors();
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={{ paddingHorizontal: 9, paddingVertical: 9, borderRadius: 7, backgroundColor: c.dark ? '#263329' : '#F3F5EF', opacity: disabled ? 0.45 : 1 }}><Text style={{ color: c.accent, fontFamily: 'QuranBody', fontWeight: '600', fontSize: 10 }}>{title}</Text></Pressable>;
}

function ActionChip({ label, onPress, c }: { label: string; onPress: () => void; c: ReturnType<typeof useColors> }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={[styles.actionChip, { backgroundColor: c.dark ? '#202B23' : c.panel, borderColor: c.dark ? '#354338' : '#E8EBE3' }]}><Text style={{ color: c.dark ? '#E4EBE4' : '#748074', fontFamily: 'QuranBody', fontSize: 11, fontWeight: '500' }}>{label}</Text></Pressable>;
}

const styles = {
  status: { alignItems: 'center' as const, padding: 18 },
  mushafPage: { minHeight: 490, paddingTop: 22, paddingHorizontal: 20, paddingBottom: 22, marginTop: 1, borderWidth: 1, borderRadius: 5 },
  paperInner: { position: 'absolute' as const, top: 1, right: 1, bottom: 1, left: 1, borderWidth: 5, borderRadius: 3 },
  pageControls: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, paddingTop: 13, gap: 6 },
  ayahNumber: { minHeight: 24, minWidth: 30, paddingHorizontal: 8, borderRadius: 6, alignItems: 'center' as const, justifyContent: 'center' as const },
  actionChip: { minHeight: 48, borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, justifyContent: 'center' as const },
  legendPanel: { borderWidth: 1, borderRadius: 8, padding: 13, marginTop: -5, marginBottom: 15, flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 9 },
  legendHeading: { width: '100%' as const, flexDirection: 'row' as const, alignItems: 'baseline' as const, justifyContent: 'space-between' as const },
  legendItem: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 5 },
  surahHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, marginTop: 0, marginBottom: 15, padding: 14, borderWidth: 1, borderRadius: 8 },
  surahOrnament: { width: 38, height: 38, borderRadius: 19, alignItems: 'center' as const, justifyContent: 'center' as const },
  wordContext: { padding: 9, borderRadius: 6, marginTop: 10 },
};

