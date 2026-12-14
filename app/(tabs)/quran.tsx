import {stagingCurlEnabled} from '@/features/quran/immersive/stagingCurl';
import { loadReading, loadRecitation, loadJuzStart, loadTransliteration, quranJson } from '@/services/quranResources';
import { useFocusEffect } from 'expo-router';
import { AppState, BackHandler } from 'react-native';
import { useCallback } from 'react';
import { cachedQuranChapters, fetchQuranChapters } from '@/services/quranChapters';
import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, PanResponder, Pressable, Text, TextInput, View } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Label } from '@/components/ui';
import { ArchivalScreen } from '@/features/sanctuary/ArchivalScreen';
import { SanctuarySection } from '@/features/sanctuary/FormLayout';
import { sanctuaryStroke, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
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
import { IndexNavigation } from '@/features/quran/IndexNavigation';
import { IlluminatedStudyReader, StudyAction, type StudyLayer } from '@/features/quran/IlluminatedStudyReader';
import { ListeningSanctuary } from '@/features/quran/ListeningSanctuary';
import { audioAyahKey, useReaderPlayback, type AudioAyah } from '@/features/quran/useReaderPlayback';
import { QuietSurahIndex } from '@/features/quran/QuietSurahIndex';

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

type ReaderPosition = { surahId: number; page: number; ayah: number; mode: 'verse' | 'mushaf' };

export default function QuranScreen() {
  const { state, loading: restoring, updateState } = useApp();
  const { resume } = useLocalSearchParams<{ resume?: string }>();
  const quran = state.quran;
  const [chapters, setChapters] = useState<Surah[]>(() => cachedQuranChapters() ?? []);
  const [position, setPosition] = useState<ReaderPosition | null>(null);
  const [resumeVersion, setResumeVersion] = useState(0);
  const [retry, setRetry] = useState(0);
  const [catalogError, setCatalogError] = useState('');
  const [openError, setOpenError] = useState('');
  const [opening, setOpening] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const handledResume = useRef<string | undefined>(undefined);
  useEffect(() => {
    const controller = new AbortController();
    fetchQuranChapters(controller.signal).then(items => {
      if (!controller.signal.aborted) setChapters([...items].sort((a, b) => a.number - b.number));
    }).catch(() => {
      if (!controller.signal.aborted) setCatalogError('The Surah list could not load.');
    });
    return () => controller.abort();
  }, [retry]);

  useFocusEffect(useCallback(() => {
    return () => {
      pending.current?.abort();
      pending.current = null;
      setOpening(false);
    };
  }, []));

  const resumeReading = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    setOpening(false);
    setOpenError('');
    setResumeVersion(version => version + 1);
    setPosition({ mode: quran.mode, page: quran.page, surahId: quran.progress?.surahId ?? quran.lastSurah,
      ayah: quran.progress?.ayah ?? 0 });
  }, [quran]);

  useEffect(() => {
    if (!restoring && resume && handledResume.current !== resume) {
      handledResume.current = resume;
      resumeReading();
    }
  }, [restoring, resume, resumeReading]);

  useFocusEffect(useCallback(() => {
    if (!position) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      setPosition(null);
      return true;
    });
    return () => listener.remove();
  }, [position]));

  async function resolvePosition(resolve: (signal: AbortSignal) => Promise<ReaderPosition>) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setOpening(true);
    setOpenError('');
    try {
      const next = await resolve(controller.signal);
      if (!controller.signal.aborted) setPosition(next);
    } catch {
      if (!controller.signal.aborted) setOpenError('The reader could not open that passage. Select it to try again.');
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setOpening(false);
      }
    }
  }

  return <View style={{ flex: 1 }}>
    <View style={{ flex: 1, display: position ? 'none' : 'flex' }}>
      <QuietSurahIndex chapters={chapters} bookmarks={quran.bookmarks} progress={quran.progress}
        loading={!chapters.length && !catalogError} error={openError || catalogError} opening={opening}
        onRetry={catalogError && !openError ? () => { setCatalogError(''); setRetry(value => value + 1); } : undefined}
        onContinue={resumeReading}
        onSurah={chapter => {
          setOpenError('');
          if (quran.mode === 'verse') {
            setPosition({ mode: 'verse', page: quran.page, surahId: chapter.number, ayah: 0 });
            return;
          }
          void resolvePosition(async signal => {
            const start = await readJson<Surah & { ayahs: Ayah[] }>(`${API}/surah/${chapter.number}/quran-uthmani`, signal);
            const page = start.ayahs[0]?.page;
            if (!Number.isInteger(page) || page < 1 || page > 604) throw new Error('Invalid Mushaf page');
            return { mode: 'mushaf', page, surahId: chapter.number, ayah: 0 };
          });
        }}
        onJuz={juz => {
          void resolvePosition(async signal => {
            const first = await loadJuzStart(juz, signal);
            return { mode: quran.mode, page: first.page, surahId: first.surah!.number, ayah: first.numberInSurah };
          });
        }}
        onBookmark={bookmark => {
          setOpenError('');
          updateState(draft => { draft.quran.mode = 'verse'; draft.quran.lastSurah = bookmark.surahId; });
          setPosition({ mode: 'verse', page: quran.page, surahId: bookmark.surahId, ayah: bookmark.ayah });
        }} />
    </View>
    {position && <QuranReading key={`${resumeVersion}:${position.mode}:${position.page}:${position.surahId}:${position.ayah}`}
      position={position} onIndex={() => setPosition(null)} />}
  </View>;
}

export function QuranReading({ listen = false, position, onIndex }: {
  listen?: boolean; position?: ReaderPosition; onIndex?: () => void;
}) {
  const c = useColors();
  const router = useRouter();
  const [fontsLoaded, fontError] = useFonts({
    QuranArabic: require('../../assets/fonts/NotoNaskhArabic.ttf'),
    QuranBody: require('../../assets/fonts/DMSans.ttf'),
    QuranHeading: require('../../assets/fonts/Manrope.ttf'),
  });
  const { state, updateState } = useApp();
  const [chapters, setChapters] = useState<Surah[]>(() => cachedQuranChapters() ?? []);
  const [catalogFailure, setCatalogFailure] = useState('');
  const [surahId, setSurahId] = useState(position?.surahId ?? (state.quran.lastSurah || 1));
  const [surah, setSurah] = useState<Surah | null>(null);
  const [verses, setVerses] = useState<Ayah[]>([]);
  const [pageAyahs, setPageAyahs] = useState<Ayah[]>([]);
  const [page, setPage] = useState(position?.page ?? (state.quran.page || 1));
  const [textScale,setTextScale]=useState(typeof state.quran.readerScale==='number'&&Number.isFinite(state.quran.readerScale)?Math.max(.8,Math.min(1.4,state.quran.readerScale)):1);
  const juzAbort=useRef<AbortController|null>(null);
  useEffect(()=>()=>juzAbort.current?.abort(),[]);
  const [query, setQuery] = useState('');
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState(() => position?.ayah ?? (state.quran.progress?.surahId === state.quran.lastSurah ? state.quran.progress.ayah : 0));
  const [verseStart,setVerseStart]=useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const [mode, setMode] = useState<'verse' | 'mushaf'>(listen ? 'verse' : position?.mode ?? state.quran.mode ?? 'verse');
  const [studyLayer, setStudyLayer] = useState<StudyLayer>('translation');
  const [editorialOpen, setEditorialOpen] = useState(false);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [transliteration, setTransliteration] = useState<{ surahId: number; rows: Record<number, string> }>();
  const [transliterationError, setTransliterationError] = useState('');
  const [pageSelection, setPageSelection] = useState<AudioAyah | null>(
    position?.mode === 'mushaf' && position.ayah ? { surahId: position.surahId, ayah: position.ayah } : null,
  );
  const fidelityReader = !listen && !!onIndex;
  const setReaderCanvas = useContext(IndexNavigation);
  const illuminated = !listen && mode === 'verse';
  const theme = useSanctuaryTheme();
  useLayoutEffect(() => {
    if (listen) return;
    setReaderCanvas(mode);
    return () => setReaderCanvas(null);
  }, [listen, mode, setReaderCanvas]);
  const [tajweed, setTajweed] = useState(Boolean(state.quran.tajweedEnabled));
  const [wordContext, setWordContext] = useState<{ key: string; word: string; index: number } | null>(null);
  const [script, setScript] = useState<'uthmani' | 'tajweed'>(state.quran.mushafScript || 'uthmani');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tafseerKey, setTafseerKey] = useState('');
  const [tafsirResult, setTafsirResult] = useState<{ key: string; text: string; error: string } | null>(null);
  const [readingWarning,setReadingWarning]=useState('');
  const [audioError,setAudioError]=useState('');
  const [audioUrls,setAudioUrls]=useState<Record<number,string>>({});
  const [tafsirRetry,setTafsirRetry]=useState(0);
  const [activeAudio, setActiveAudio] = useState('');
  const player = useAudioPlayer(null);
  const audioStatus = useAudioPlayerStatus(player);
  const listRef = useRef<FlatList<Ayah>>(null);
  const pageScroll = usePageScroll(listRef, mode);
  const window=verseWindow(verses.length,verseStart);
  const visibleVerses=verses.slice(window.start,window.end);
  const selectedIndex = selectedAyah > 0 ? verses.findIndex(verse => verse.numberInSurah === selectedAyah) : verseStart;
  const currentIndex = Math.max(0, selectedIndex);
  const currentAyah = verses[currentIndex];
  const passageKey = currentAyah ? `${surahId}:${currentAyah.numberInSurah}` : '';
  const selectedPageIndex = pageSelection ? pageAyahs.findIndex(item =>
    item.surah?.number === pageSelection.surahId && item.numberInSurah === pageSelection.ayah) : -1;
  const pageIndex = Math.max(0, selectedPageIndex);
  const readerAyah = mode === 'mushaf' ? pageAyahs[pageIndex] : currentAyah;
  const readerSurah = mode === 'mushaf' ? readerAyah?.surah : surah;
  const requestedTafsir = illuminated ? (studyLayer === 'tafsir' || editorialOpen ? passageKey : '') : tafseerKey;
  function audioTarget(item: Ayah | undefined): AudioAyah | undefined {
    return item && { surahId: item.surah?.number ?? item.surahId ?? surahId, ayah: item.numberInSurah };
  }
  const readerTarget = fidelityReader && !loading && !error ? audioTarget(readerAyah) : undefined;
  const playback = useReaderPlayback(readerTarget, from => {
    const items = mode === 'mushaf' ? pageAyahs : verses;
    const index = items.findIndex(item => {
      const target = audioTarget(item);
      return target?.surahId === from.surahId && target.ayah === from.ayah;
    });
    if (index < 0) return undefined;
    const next = audioTarget(items[index + 1]);
    if (next) {
      if (mode === 'mushaf') setPageSelection(next);
      else setSelectedAyah(next.ayah);
      return next;
    }
    if (mode === 'mushaf' && page < 604) {
      const count = items[index].surah?.numberOfAyahs;
      const following = count && from.ayah < count
        ? { surahId: from.surahId, ayah: from.ayah + 1 }
        : from.surahId < 114 ? { surahId: from.surahId + 1, ayah: 1 } : undefined;
      if (following) {
        setPageSelection(following);
        setPage(page + 1);
      }
      return following;
    }
    if (mode === 'verse' && from.surahId < 114) {
      const following = { surahId: from.surahId + 1, ayah: 1 };
      setSurahId(following.surahId);
      setSelectedAyah(1);
      return following;
    }
    return undefined;
  });
  const activeReaderKey = playback.target ? audioAyahKey(playback.target) : undefined;
  const currentTafsir = tafsirResult?.key === requestedTafsir ? tafsirResult : null;
  const turnVerses=(start:number)=>{setSelectedAyah(0);setVerseStart(start);listRef.current?.scrollToOffset({offset:0,animated:false});};
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeAttempts = useRef(0);
  const surahSelectionRef = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    setCatalogFailure('');
    fetchQuranChapters(controller.signal).then(value => {
      if (!controller.signal.aborted) setChapters(value);
    }).catch((e: Error) => {
      if (!controller.signal.aborted) setCatalogFailure(e.message);
    });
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
        if (!result.ayahs.length || result.ayahs.some((ayah) => ayah.page !== page || !ayah.text || !ayah.numberInSurah || !ayah.surah?.number)) throw new Error('The Mushaf page did not include valid surah and ayah metadata.');
        setPageAyahs(result.ayahs);
        const first = result.ayahs[0];
        const anchor = pageSelection && result.ayahs.find(item =>
          item.surah?.number === pageSelection.surahId && item.numberInSurah === pageSelection.ayah) || first;
        setSurah(first.surah ?? null);
        setSurahId(first.surah!.number);
        updateState((draft) => {
          draft.quran.page = page;
          draft.quran.lastSurah = anchor.surah!.number;
          draft.quran.progress = { surahId: anchor.surah!.number, surahName: anchor.surah!.englishName, ayah: anchor.numberInSurah };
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
    if(mode==='verse' && !fidelityReader)void loadRecitation(surahId,controller.signal).then(value=>{if(!controller.signal.aborted)setAudioUrls(value);}).catch(()=>{if(!controller.signal.aborted)setAudioError('Recitation is unavailable. You can continue reading and retry the audio.');});
    return()=>controller.abort();
  },[mode,surahId,retryKey,fidelityReader]);
  useFocusEffect(useCallback(()=>()=>{player.pause();},[player]));
  useEffect(()=>{const sub=AppState.addEventListener('change',value=>{if(value!=='active')player.pause();});return()=>sub.remove();},[player]);

  useEffect(() => { if (audioStatus.didJustFinish) setActiveAudio(''); }, [audioStatus.didJustFinish]);
  useEffect(() => {
    if (illuminated || loading || mode !== 'verse' || selectedAyah < 1 || verses.length === 0 || !fontsLoaded) return;
    const target=verses.findIndex(ayah=>ayah.numberInSurah===selectedAyah);
    if(target<0){setSelectedAyah(0);return;}
    if(verseStart!==target){setVerseStart(target);return;}
    resumeAttempts.current=0;
    resumeTimer.current=setTimeout(()=>{listRef.current?.scrollToIndex({index:0,animated:false,viewPosition:0});setSelectedAyah(0);},250);
    return()=>{if(resumeTimer.current)clearTimeout(resumeTimer.current);};
  },[illuminated,loading,mode,selectedAyah,verses,fontsLoaded,verseStart]);

  useEffect(() => () => { if (resumeTimer.current) clearTimeout(resumeTimer.current); }, [mode, surahId,verseStart]);

  useEffect(() => {
    if (!requestedTafsir) return;
    const controller = new AbortController();
    setTafsirResult(null);
    fetch(`https://api.qurancdn.com/api/qdc/tafsirs/169/by_ayah/${requestedTafsir}?locale=en`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Tafsir is unavailable.');
        return response.json();
      })
      .then(payload => {
        if (controller.signal.aborted) return;
        const tafsir = payload?.tafsir;
        if (!tafsir?.text || (tafsir.verse_key && tafsir.verse_key !== requestedTafsir)) {
          throw new Error('The tafsir response did not match the selected ayah.');
        }
        const text = String(tafsir.text).replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n\n').replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        if (!text) throw new Error('The source returned no commentary.');
        setTafsirResult({ key: requestedTafsir, text, error: '' });
      })
      .catch((e: Error) => {
        if (!controller.signal.aborted) setTafsirResult({ key: requestedTafsir, text: '', error: `Tafsir Ibn Kathir could not be loaded: ${e.message}` });
      });
    return () => controller.abort();
  }, [requestedTafsir, tafsirRetry]);

  useEffect(() => {
    if (!illuminated || !showTransliteration) return;
    const controller = new AbortController();
    setTransliterationError('');
    loadTransliteration(surahId, controller.signal).then(rows => {
      if (!controller.signal.aborted) setTransliteration({ surahId, rows });
    }).catch(() => {
      if (!controller.signal.aborted) setTransliterationError('Transliteration could not load.');
    });
    return () => controller.abort();
  }, [illuminated, showTransliteration, surahId, retryKey]);

  const suggestions = useMemo(() => rankSurahs(chapters, query), [query, chapters]);

  const playerPan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dx) > 40 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.2,
    onPanResponderRelease: (_event, gesture) => {
      if (Math.abs(gesture.dx) < 40) return;
      changePage(gesture.dx > 0 ? 1 : -1);
    },
  })).current;

  function changePage(delta: number) { playback.stop(); setPageSelection(null); juzAbort.current?.abort();surahSelectionRef.current++;setPage((previous) => Math.min(604, Math.max(1, previous + delta))); }
  function changeMode(next: 'verse' | 'mushaf') {
    if (next === mode) return;
    playback.stop();
    setEditorialOpen(false);
    juzAbort.current?.abort();
    surahSelectionRef.current++;
    if (next === 'verse') {
      setVerseStart(0);
      setSelectedAyah(readerAyah?.numberInSurah ?? 0);
      if (readerSurah) setSurahId(readerSurah.number);
    } else if (currentAyah && currentAyah.page >= 1 && currentAyah.page <= 604) {
      setPageSelection(audioTarget(currentAyah) ?? null);
      setPage(currentAyah.page);
    }
    setMode(next);
    updateState(draft => { draft.quran.mode = next; });
  }

  function chooseSurah(item: Surah, ayah = 0) {
    playback.stop();
    setEditorialOpen(false);
    setPageSelection(mode === 'mushaf' ? { surahId: item.number, ayah: 1 } : null);
    juzAbort.current?.abort();
    surahSelectionRef.current += 1;
    const selection = surahSelectionRef.current;
    setSelectedAyah(ayah);setVerseStart(0);setSurahId(item.number); setSurah(item); setQuery('');
    setShowBookmarks(false);
    if (mode === 'mushaf') {
      setLoading(true); setError(''); setPageAyahs([]);
      readJson<Surah & { ayahs: Ayah[] }>(`${API}/surah/${item.number}/quran-uthmani`)
        .then((result) => { if (selection !== surahSelectionRef.current) return; const firstPage = result.ayahs[0]?.page; if (!firstPage) throw new Error('This surah has no page metadata.'); if (firstPage === page) setRetryKey((value) => value + 1); else setPage(firstPage); updateState((draft) => { draft.quran.lastSurah = item.number; }); })
        .catch((e: Error) => { if (selection === surahSelectionRef.current) { setError(e.message); setLoading(false); } });
    } else updateState((draft) => { draft.quran.lastSurah = item.number; });
  }

  async function chooseJuz(juz:number){
    playback.stop();
    setPageSelection(null);
    juzAbort.current?.abort();const controller=new AbortController();juzAbort.current=controller;const selection=++surahSelectionRef.current;setLoading(true);setError('');
    try{const first=await loadJuzStart(juz,controller.signal);if(controller.signal.aborted||selection!==surahSelectionRef.current)return;
      if(mode==='mushaf'){if(first.page===page)setRetryKey(v=>v+1);else setPage(first.page);}
      else{setSelectedAyah(first.numberInSurah);if(first.surah!.number===surahId)setLoading(false);else setSurahId(first.surah!.number);}
    }catch(e){if(!controller.signal.aborted){setLoading(false);setError(e instanceof Error?e.message:'Juz could not load.');}}
  }

  function openBookmark(item: TrackerState['quran']['bookmarks'][number]) {
    playback.stop();
    juzAbort.current?.abort();surahSelectionRef.current++;
    const chapter = chapters.find((entry) => entry.number === item.surahId);
    if (!chapter) { Alert.alert('Surah list unavailable', 'Reload the Quran screen and try again.'); return; }
    setMode('verse'); setShowBookmarks(false); setQuery(''); setSurahId(item.surahId); setSelectedAyah(item.ayah);
    updateState((draft) => { draft.quran.mode = 'verse'; draft.quran.lastSurah = item.surahId; });
  }

  function toggleBookmark(ayah: Ayah) {
    const owner = ayah.surah ?? surah;
    if (!owner) return;
    updateState(draft => {
      const same = (item: TrackerState['quran']['bookmarks'][number]) =>
        item.surahId === owner.number && item.ayah === ayah.numberInSurah;
      draft.quran.bookmarks = draft.quran.bookmarks.some(same)
        ? draft.quran.bookmarks.filter(item => !same(item))
        : [...draft.quran.bookmarks, { surahId: owner.number, surahName: owner.englishName, ayah: ayah.numberInSurah, text: ayah.text,
          ...(Number.isInteger(ayah.page) && ayah.page >= 1 && ayah.page <= 604 ? { page: ayah.page } : {}) }];
    });
  }

  function bookmark(ayah: Ayah) {
    return state.quran.bookmarks.some(item => item.surahId === (ayah.surah?.number ?? ayah.surahId ?? surah?.number)
      && item.ayah === ayah.numberInSurah);
  }

  function play(ayah: Ayah) {
    const uri=audioUrls[ayah.numberInSurah]||ayah.audio;
    if(!uri)return Alert.alert('Recitation unavailable','Audio has not loaded for this ayah. Reading remains available.');
    try{if(activeAudio===uri){if(audioStatus.playing)player.pause();else player.play();return;}
      player.replace(uri);player.play();setActiveAudio(uri);setAudioError('');
    }catch{setAudioError('Recitation could not start. Check your connection and retry.');}
  }

  if (!fontsLoaded && !fontError) return <ArchivalScreen scroll={false}><View style={styles.status}><ActivityIndicator color={c.accent} /></View></ArchivalScreen>;

  const retryReading = () => { setError(''); setRetryKey(value => value + 1); };
  const retryTafsir = () => { setTafsirResult(null); setTafsirRetry(value => value + 1); };
  const setTextSize = (value: number) => {
    setTextScale(value);
    updateState(draft => { draft.quran.readerScale = value; });
  };
  const toggleTajweed = () => {
    if (mode === 'mushaf') {
      const next = script === 'tajweed' ? 'uthmani' : 'tajweed';
      setScript(next);
      updateState(draft => { draft.quran.mushafScript = next; });
    } else {
      const next = !tajweed;
      setTajweed(next);
      updateState(draft => { draft.quran.tajweedEnabled = next; });
    }
  };
  const colored = mode === 'mushaf' ? script === 'tajweed' : tajweed;
  const lastRead = state.quran.progress?.surahId === readerSurah?.number
    && state.quran.progress?.ayah === readerAyah?.numberInSurah;
  const audioControls = <QuranAudioControls buffering={audioStatus.isBuffering} error={audioStatus.error}
    playing={audioStatus.playing} currentTime={audioStatus.currentTime || 0} duration={audioStatus.duration || 0}
    enabled={!!activeAudio} onToggle={() => { if (audioStatus.playing) player.pause(); else player.play(); }}
    onSeek={seconds => { void player.seekTo(seconds); }} />;
  const availableAyah = !loading && !error ? readerAyah : undefined;
  const selectVerse = (next: number) => {
    playback.stop();
    setSelectedAyah(next);
    setWordContext(null);
  };
  const previousSurah = chapters.find(item => item.number === surahId - 1);
  const nextSurah = chapters.find(item => item.number === surahId + 1);
  function turnStudy(delta: -1 | 1) {
    const adjacent = verses[currentIndex + delta];
    if (adjacent) selectVerse(adjacent.numberInSurah);
    else if (delta < 0 && previousSurah) chooseSurah(previousSurah, previousSurah.numberOfAyahs);
    else if (delta > 0 && nextSurah) chooseSurah(nextSurah, 1);
  }
  function selectPage(next: number) {
    if (!Number.isInteger(next) || next < 1 || next > 604) return;
    playback.stop();
    juzAbort.current?.abort();
    setPageSelection(null);
    if (next !== page) {
      surahSelectionRef.current++;
      setPage(next);
    }
    if (mode !== 'mushaf') {
      setMode('mushaf');
      updateState(draft => { draft.quran.mode = 'mushaf'; });
    }
  }
  function playReaderAyah(index?: number) {
    if (mode === 'mushaf' && index !== undefined) {
      const target = audioTarget(pageAyahs[index]);
      if (target) {
        setPageSelection(target);
        playback.toggle(target);
      }
    } else {
      playback.toggle(readerTarget);
    }
  }
  function playNeighbor(delta: number) {
    const items = mode === 'mushaf' ? pageAyahs : verses;
    const next = audioTarget(items[(mode === 'mushaf' ? pageIndex : currentIndex) + delta]);
    if (!next) return;
    if (mode === 'mushaf') setPageSelection(next);
    else setSelectedAyah(next.ayah);
    playback.toggle(next);
  }

  if (fidelityReader && onIndex) return <IlluminatedStudyReader
    surahId={readerSurah?.number ?? surahId} surahName={readerSurah?.englishName}
    surahArabic={readerSurah?.name} ayahCount={readerSurah?.numberOfAyahs}
    page={mode === 'mushaf' ? { number: page, ayahs: pageAyahs, activeIndex: pageIndex } : undefined}
    transliteration={showTransliteration && transliteration?.surahId === surahId && availableAyah
      ? transliteration.rows[availableAyah.numberInSurah] : undefined}
    onEditorial={setEditorialOpen}
    audio={{
      playing: playback.status.playing, buffering: playback.pending || playback.status.isBuffering,
      progress: playback.status.duration ? Math.min(1, playback.status.currentTime / playback.status.duration) : 0,
      reciter: playback.reciterName, activeKey: activeReaderKey, error: playback.error, onToggle: playReaderAyah,
    }}
    ayah={availableAyah} layer={studyLayer} onLayer={setStudyLayer} textScale={textScale}
    loading={loading} error={error} warning={readingWarning} tajweed={colored}
    saved={!!availableAyah && bookmark(availableAyah)}
    word={wordContext?.key === passageKey ? wordContext ?? undefined : undefined}
    tafsir={{ text: currentTafsir?.text ?? '', error: currentTafsir?.error ?? '',
      loading: !!requestedTafsir && !currentTafsir, onRetry: retryTafsir }}
    onBack={onIndex} onRetry={retryReading} onBookmark={() => { if (availableAyah) toggleBookmark(availableAyah); }}
    onWord={(index, word) => {
      setWordContext({ key: passageKey, word, index });
      updateState(draft => { draft.quran.focus = { key: passageKey, index }; });
    }}
    onPrevious={availableAyah && (mode === 'mushaf' ? page > 1 : currentIndex > 0 || previousSurah)
      ? () => mode === 'mushaf' ? changePage(-1) : turnStudy(-1) : undefined}
    onNext={availableAyah && (mode === 'mushaf' ? page < 604 : currentIndex < verses.length - 1 || nextSurah)
      ? () => mode === 'mushaf' ? changePage(1) : turnStudy(1) : undefined}
    modeOptions={close => <>
      <StudyAction label="Illuminated Study" selected={mode === 'verse'} onPress={() => { changeMode('verse'); close(); }} />
      <StudyAction label="Pure Mushaf" selected={mode === 'mushaf'} onPress={() => { changeMode('mushaf'); close(); }} />
      {mode === 'mushaf' && stagingCurlEnabled() && <StudyAction label="Open page-curl reader"
        onPress={() => { close(); router.push('../mushaf-reader'); }} />}
    </>}
    jumpOptions={close => <>
      <TextInput accessibilityLabel="Search Surahs" placeholder="Search Surahs" value={query} onChangeText={setQuery}
        placeholderTextColor={theme.secondary} style={[typography.ui, {
          color: theme.ink, minHeight: 48, borderBottomWidth: sanctuaryStroke, borderBottomColor: theme.hairline,
        }]} />
      {!!query.trim() && suggestions.map(item => <StudyAction key={item.number} label={`${item.number} · ${item.englishName}`}
        onPress={() => { chooseSurah(item); close(); }} />)}
      {!!query.trim() && !suggestions.length && <Text style={[typography.ui, { color: theme.secondary }]}>No matching Surahs.</Text>}
      {!!catalogFailure && <StudyAction label="Retry Surah list" onPress={retryReading} />}
      {mode === 'verse' && verses.length > 0 && <QuranSelect compact label="Jump to ayah" value={String(availableAyah?.numberInSurah ?? '')}
        options={verses.map(ayah => ({ value: String(ayah.numberInSurah), label: `Ayah ${ayah.numberInSurah}` }))}
        onChange={value => { selectVerse(Number(value)); close(); }} />}
      {mode === 'mushaf' && pageAyahs.length > 0 && <QuranSelect compact label="Ayah on this page" value={String(pageIndex)}
        options={pageAyahs.map((item, index) => ({ value: String(index), label: `${item.surah?.englishName} · Ayah ${item.numberInSurah}` }))}
        onChange={value => { playback.stop(); setPageSelection(audioTarget(pageAyahs[Number(value)]) ?? null); close(); }} />}
      <QuranSelect compact label="Jump to Mushaf page" value={String(page)}
        options={Array.from({ length: 604 }, (_, index) => ({ value: String(index + 1), label: `Page ${index + 1}` }))}
        onChange={value => { selectPage(Number(value)); close(); }} />
      <QuranSelect label="Jump to Juz" value="" options={[
        { value: '', label: 'Jump to Juz' },
        ...Array.from({ length: 30 }, (_, index) => ({ value: String(index + 1), label: `Juz ${index + 1}` })),
      ]} onChange={value => { if (value) { void chooseJuz(Number(value)); close(); } }} />
      <Text accessibilityRole="header" style={[typography.ui, { color: theme.secondary }]}>Saved ayahs</Text>
      {state.quran.bookmarks.length ? state.quran.bookmarks.map(item => <StudyAction key={`${item.surahId}:${item.ayah}`}
        label={`${item.surahName} · Ayah ${item.ayah}`} onPress={() => { openBookmark(item); close(); }} />)
        : <Text style={[typography.ui, { color: theme.secondary }]}>No ayahs saved yet.</Text>}
    </>}
    settings={<ListeningSanctuary playback={playback}
      surah={chapters.find(item => item.number === playback.target?.surahId)?.englishName ?? readerSurah?.englishName ?? 'Quran'}
      ayah={playback.target?.ayah ?? availableAyah?.numberInSurah}
      onToggle={() => playback.toggle(playback.target ?? readerTarget)}
      onPrevious={(mode === 'mushaf' ? pageIndex : currentIndex) > 0 ? () => playNeighbor(-1) : undefined}
      onNext={(mode === 'mushaf' ? pageIndex < pageAyahs.length - 1 : currentIndex < verses.length - 1)
        ? () => playNeighbor(1) : undefined} />}
    readingOptions={<>
      {mode === 'verse' && <>
        <StudyAction label={showTransliteration ? 'Hide transliteration' : 'Show transliteration'}
          selected={showTransliteration} onPress={() => setShowTransliteration(value => !value)} />
        {showTransliteration && !!transliterationError && <>
          <Text accessibilityLiveRegion="polite" style={[typography.ui, { color: theme.secondary }]}>{transliterationError}</Text>
          <StudyAction label="Retry transliteration" onPress={retryReading} />
        </>}
      </>}
      <Text accessibilityRole="header" style={[typography.ui, { color: theme.secondary }]}>Arabic text size</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <StudyAction label="A−" accessibilityLabel="Decrease Arabic text size" disabled={textScale <= .8}
          onPress={() => setTextSize(Math.max(.8, Math.round((textScale - .1) * 10) / 10))} />
        <Text style={[typography.ui, { color: theme.ink }]}>{Math.round(textScale * 100)}%</Text>
        <StudyAction label="A+" accessibilityLabel="Increase Arabic text size" disabled={textScale >= 1.4}
          onPress={() => setTextSize(Math.min(1.4, Math.round((textScale + .1) * 10) / 10))} />
      </View>
      <StudyAction label={colored ? 'Turn off Tajweed wash' : 'Turn on Tajweed wash'} selected={colored} onPress={toggleTajweed} />
      {colored && <View style={{ gap: 8 }}>
        <Text accessibilityRole="header" style={[typography.ui, { color: theme.secondary }]}>Tajweed color key</Text>
        {TAJWEED_KEY.map(([color, label]) => <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 8, height: 8, backgroundColor: c.dark ? darkTajweedColor(color) : color }} />
          <Text style={[typography.ui, { color: theme.ink }]}>{label}</Text>
        </View>)}
      </View>}
      {availableAyah && <StudyAction label={lastRead ? 'Last read ayah' : 'Set as last read'} selected={lastRead} onPress={() => updateState(draft => {
        const id = readerSurah?.number ?? surahId;
        draft.quran.lastSurah = id;
        draft.quran.progress = { surahId: id, surahName: readerSurah?.englishName ?? `Surah ${id}`, ayah: availableAyah.numberInSurah };
      })} />}
      <Text style={[typography.ui, { color: theme.secondary }]}>Arabic text and Saheeh International meaning · Al Quran Cloud</Text>
    </>} />;

  const header = <View style={{ paddingHorizontal: 18, zIndex: 20 }}>
    {onIndex && <ReaderButton title="← Index" onPress={onIndex} />}
    <View style={{ height: 54, borderBottomWidth: sanctuaryStroke, borderBottomColor: c.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 27 }}><Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700', letterSpacing: 1.2 }}>YOUR SPACE  /  QUR’AN</Text><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 10 }}>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text><Pressable accessibilityRole="button" accessibilityLabel="Go to Home" onPress={() => router.navigate('/(tabs)')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: c.accent }}>⌂</Text></Pressable></View></View>
    <View style={{ marginBottom: 20, gap: 7 }}>
      <Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700', letterSpacing: 1.45 }}>READ, LISTEN, RETURN</Text>
      <Text accessibilityRole="header" style={{ color: c.text, fontFamily: 'QuranHeading', fontSize: 25, lineHeight: 32, fontWeight: '700', letterSpacing: -1.2 }}>The Qur’an<Text style={{ color: c.accent }}>.</Text></Text>
      <Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 12, lineHeight: 18 }}>A quiet space for your recitation and reflection.</Text>
      {mode === 'verse' && <Pressable accessibilityRole="button" accessibilityState={{ expanded: showBookmarks }} onPress={() => setShowBookmarks((value) => !value)} style={{ alignSelf: 'flex-start', marginTop: 5, minWidth: 48, minHeight: 48, justifyContent: 'center' }}><Text style={{ color: c.accent, fontFamily: 'QuranBody', fontWeight: '600', fontSize: 11 }}>♡ Saved ayahs ({state.quran.bookmarks.length})</Text></Pressable>}
    </View>
    <QuranToolbar textScale={textScale} onTextScale={value=>{setTextScale(value);updateState(d=>{d.quran.readerScale=value;});}} query={query} onQuery={setQuery} suggestions={suggestions} onSurah={chooseSurah} mode={mode} onMode={changeMode} script={script} onScript={(next) => { setScript(next); updateState((draft) => { draft.quran.mushafScript = next; }); }} tajweed={tajweed} onTajweed={() => { const next = !tajweed; setTajweed(next); updateState((draft) => { draft.quran.tajweedEnabled = next; }); }} />
    {mode === 'verse' && tajweed && <View style={[styles.legendPanel, { borderColor: c.line }]}>
      <View style={styles.legendHeading}><Label style={{ color: c.text, fontFamily: 'QuranHeading', fontWeight: '700', fontSize: 10 }}>Tajweed color key</Label><Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9 }}>Verified color-coded text</Label></View>
      {TAJWEED_KEY.map(([color, label], index) => <View key={index} style={styles.legendItem}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.dark ? darkTajweedColor(color) : color }} /><Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9 }}>{label}</Label></View>)}
    </View>}
    {!!catalogFailure && <SanctuarySection><Label>{catalogFailure}</Label><ReaderButton title="Retry Surah list" onPress={retryReading} /></SanctuarySection>}
    {loading && <View style={styles.status}><ActivityIndicator color={c.accent} /><Label style={{ color: c.muted, marginTop: 8 }}>Loading verified Quran text…</Label></View>}
    <View style={{marginBottom:15}}><QuranSelect label="Jump to Juz" value="" options={[{value:'',label:'Jump to Juz'},...Array.from({length:30},(_,i)=>({value:String(i+1),label:`Juz ${i+1}`}))]} onChange={value=>{if(value)void chooseJuz(Number(value));}}/></View>
    {!!readingWarning&&!loading&&<SanctuarySection><Label>{readingWarning}</Label><ReaderButton title="Retry meaning" onPress={()=>setRetryKey(v=>v+1)}/></SanctuarySection>}
    {!!audioError&&<SanctuarySection><Label>{audioError}</Label><ReaderButton title="Retry audio" onPress={()=>setRetryKey(v=>v+1)}/></SanctuarySection>}
    {!!error && !loading && <SanctuarySection><Label style={{ color: c.error }}>{error}</Label><ReaderButton title="Try again" onPress={() => { setError(''); setRetryKey(value => value + 1); }} /></SanctuarySection>}
    {!loading && !error && surah && mode === 'verse' && <View style={[styles.surahHeader, { borderColor: c.line }]}><View style={styles.surahOrnament}><Text style={{ color: c.accent, fontSize: 20 }}>۞</Text></View><View style={{ flex: 1 }}><Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700', letterSpacing: 0.8 }}>SURAH {String(surah.number).padStart(3, '0')}</Label><Label style={{ fontFamily: 'QuranHeading', fontWeight: '700', fontSize: 16, marginTop: 3 }}>{surah.englishName}</Label><Label style={{ color: c.muted, fontFamily: 'QuranBody', marginTop: 4, fontSize: 10, lineHeight: 15 }}>{surah.englishNameTranslation} · {surah.numberOfAyahs} ayahs · {surah.revelationType}</Label></View><Text style={{ fontFamily: 'QuranArabic', fontSize: 19, color: c.accent, marginLeft: 5, maxWidth: 90, textAlign: 'right' }} accessibilityLanguage="ar">{surah.name}</Text></View>}
    {!loading && !error && mode === 'verse' && <Label style={{ fontFamily: 'QuranBody', color: c.muted, fontSize: 9, marginHorizontal: 2, marginTop: 2, marginBottom: 7 }}>Arabic text and Saheeh International meaning · Al Quran Cloud</Label>}
    {mode === 'verse' && showBookmarks && <View style={{ paddingVertical: 8, borderTopWidth: sanctuaryStroke, borderColor: c.line, marginBottom: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {state.quran.bookmarks.length ? state.quran.bookmarks.map((item) => <Pressable key={item.surahId + ':' + item.ayah} accessibilityRole="button" accessibilityLabel={item.surahName + ', ayah ' + item.ayah} onPress={() => openBookmark(item)} style={{ minWidth: 48, minHeight: 48, paddingHorizontal: 8, justifyContent: 'center' }}><Label style={{ fontFamily: 'QuranBody', fontSize: 10, color: c.accent }}>{item.surahId}:{item.ayah} ↗</Label></Pressable>) : <Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 11 }}>No ayahs saved yet.</Label>}
    </View>}
    {mode === 'verse' && !loading && !error && <QuranAudioControls buffering={audioStatus.isBuffering} error={audioStatus.error} playing={audioStatus.playing} currentTime={audioStatus.currentTime || 0} duration={audioStatus.duration || 0} enabled={!!activeAudio} onToggle={() => { if (audioStatus.playing) player.pause(); else player.play(); }} onSeek={(seconds) => { void player.seekTo(seconds); }} />}
  </View>;

  const renderItem = ({ item }: { item: Ayah }) => <AyahSection textScale={textScale} ayah={item as Ayah} tajweed={tajweed} c={c} wordContext={wordContext} bookmarked={bookmark(item as Ayah)} onBookmark={() => toggleBookmark(item as Ayah)} onAudio={() => play(item as Ayah)} onTafsir={() => setTafseerKey(`${surahId}:${(item as Ayah).numberInSurah}`)} onRead={() => updateState((draft) => { draft.quran.progress = { surahId, surahName: surah?.englishName ?? `Surah ${surahId}`, ayah: (item as Ayah).numberInSurah }; draft.quran.lastSurah = surahId; })} onWord={(index, word) => { const key = `${surahId}:${(item as Ayah).numberInSurah}`; setWordContext({ key, word, index }); updateState((draft) => { draft.quran.focus = { key, index }; }); }} />;

  const verseFooter = mode === 'verse' && !loading && !error ? <View style={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 18 }}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:14}}><ReaderButton title="Previous ayahs" disabled={!window.hasPrevious} onPress={()=>turnVerses(window.previous)}/><Label style={{fontSize:11,color:c.muted}}>Ayahs {window.start+1}–{window.end} of {verses.length}</Label><ReaderButton title="Next ayahs" disabled={!window.hasNext} onPress={()=>turnVerses(window.next)}/></View><Label style={{ fontFamily: 'QuranBody', color: c.muted, fontSize: 9, lineHeight: 15 }}>Translation: Saheeh International. Interpretive translations are meanings of the Qur’an, not the Arabic text.</Label></View> : null;

  const pageFooter = mode === 'mushaf' && !loading && !error && pageAyahs.length > 0 && <View style={{ paddingHorizontal: 18, paddingBottom: 26 }}>
    {stagingCurlEnabled()&&<ReaderButton title="Open page-curl reader" onPress={()=>router.push('../mushaf-reader')}/>}
    <View style={styles.mushafPage} {...playerPan.panHandlers}>
      <Text style={{ color: c.muted, fontFamily: 'QuranArabic', fontSize: 11, lineHeight: 28, textAlign: 'center', paddingBottom: 9, marginBottom: 15, borderBottomWidth: sanctuaryStroke, borderBottomColor: c.line }}>{script === 'tajweed' ? 'Color-coded Tajweed edition' : 'الرَّسْمُ العُثْمَانِيّ'}</Text>
      <View style={{ paddingVertical: 7, gap: 3, marginTop: -8, marginBottom: 13 }}>
        <Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 8, lineHeight: 12, fontWeight: '600' }}>Juz {[...new Set(pageRanges(pageAyahs).map((range) => range.juz))].join(', ')}</Text>
        <Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 8, lineHeight: 12, fontWeight: '600' }}>{pageRanges(pageAyahs).map((range) => range.surahName + ' · Ayahs ' + range.first + '–' + range.last).join('  /  ')}</Text>
      </View>
      <QuranText ayahs={pageAyahs} colored={script === 'tajweed'} dark={c.dark} scale={textScale} mushaf />
      <Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 10, textAlign: 'center', marginTop: 20 }}>{page}</Text>
    </View>
    <View style={styles.pageControls}>
      <ReaderButton title="← Previous" disabled={page <= 1} onPress={() => changePage(-1)} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Label style={{ fontFamily: 'QuranBody', fontSize: 9, color: c.muted }}>Page</Label><QuranSelect compact label="Mushaf page" value={String(page)} options={Array.from({ length: 604 }, (_, index) => ({ value: String(index + 1), label: String(index + 1) }))} onChange={(value) => setPage(Number(value))} /><Label style={{ fontFamily: 'QuranBody', fontSize: 9, color: c.muted }}>of 604</Label></View>
      <ReaderButton title="Next →" disabled={page >= 604} onPress={() => changePage(1)} />
    </View>
  </View>;

  return <ArchivalScreen scroll={false}>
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
    <BackToTop archival visible={pageScroll.showTop && !tafseerKey} onPress={pageScroll.top} />
    <QuranTafsir verseKey={tafseerKey} surahName={surah?.englishName} ayah={verses.find((item) => item.numberInSurah === Number(tafseerKey.split(':')[1]))} text={currentTafsir?.text ?? ''} loading={!!requestedTafsir && !currentTafsir} error={currentTafsir?.error} onRetry={retryTafsir} onClose={() => setTafseerKey('')} />
  </ArchivalScreen>;
}

function AyahSection({ textScale, ayah, tajweed, c, wordContext, bookmarked, onBookmark, onAudio, onTafsir, onRead, onWord }: { textScale:number; ayah: Ayah; tajweed: boolean; c: ReturnType<typeof useColors>; wordContext: { key: string; word: string; index: number } | null; bookmarked: boolean; onBookmark: () => void; onAudio: () => void; onTafsir: () => void; onRead: () => void; onWord: (index: number, word: string) => void }) {
  const wordKey = (ayah.surahId ?? 0) + ':' + ayah.numberInSurah;
  return <View style={{ marginHorizontal: 18, paddingVertical: 16, borderBottomWidth: sanctuaryStroke, borderColor: c.line }}>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 }}>
      <View style={[styles.ayahNumber, { marginRight: 'auto' }]}><Text style={{ color: c.muted, fontFamily: 'QuranBody', fontWeight: '700', fontSize: 9 }}>{wordKey}</Text></View>
      <AyahAction label="▶ Listen" onPress={onAudio} c={c} /><AyahAction label="▱ Tafsir" onPress={onTafsir} c={c} /><AyahAction label={bookmarked ? '♥ Saved' : '♡ Save'} onPress={onBookmark} c={c} /><AyahAction label="↗ Set last read" onPress={onRead} c={c} />
    </View>
    <QuranText scale={textScale} ayahs={[ayah]} colored={tajweed} dark={c.dark} focusedWord={wordContext?.key === wordKey ? wordContext.index : undefined} onWord={onWord} style={{ marginTop: 12, marginBottom: 14 }} />
    {!!ayah.translation && <Label style={{ fontFamily: 'QuranBody', fontSize: 12, lineHeight: 21, color: c.text, textAlign: 'left', writingDirection: 'ltr' }}>{ayah.translation}</Label>}
    {wordContext?.key === wordKey && <View style={[styles.wordContext, { borderColor: c.line }]}><Label style={{ color: c.accent, fontFamily: 'QuranBody', fontSize: 9, fontWeight: '700' }}>Word {wordContext.index + 1} selected</Label><Label style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9, lineHeight: 14, marginTop: 4 }}>Arabic word focus · the translation below is for the complete ayah.</Label></View>}
  </View>;
}

function ReaderButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  const c = useColors();
  return <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }} onPress={onPress} style={{ minWidth: 48, minHeight: 48, paddingHorizontal: 8, justifyContent: 'center' }}><Text style={{ color: disabled ? c.muted : c.accent, fontFamily: 'QuranBody', fontWeight: '600', fontSize: 12 }}>{title}</Text></Pressable>;
}

function AyahAction({ label, onPress, c }: { label: string; onPress: () => void; c: ReturnType<typeof useColors> }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.actionChip}><Text style={{ color: c.accent, fontFamily: 'QuranBody', fontSize: 11, fontWeight: '500' }}>{label}</Text></Pressable>;
}

const styles = {
  status: { alignItems: 'center' as const, padding: 18 },
  mushafPage: { minHeight: 490, paddingTop: 22, paddingHorizontal: 20, paddingBottom: 22, marginTop: 1 },
  pageControls: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, paddingTop: 13, gap: 6 },
  ayahNumber: { minHeight: 24, minWidth: 30, paddingHorizontal: 8, alignItems: 'center' as const, justifyContent: 'center' as const },
  actionChip: { minHeight: 48, minWidth: 48, paddingHorizontal: 6, justifyContent: 'center' as const },
  legendPanel: { borderTopWidth: sanctuaryStroke, paddingVertical: 12, marginTop: -5, marginBottom: 15, flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 9 },
  legendHeading: { width: '100%' as const, flexDirection: 'row' as const, alignItems: 'baseline' as const, justifyContent: 'space-between' as const },
  legendItem: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 5 },
  surahHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, marginTop: 0, marginBottom: 15, paddingVertical: 14, borderTopWidth: sanctuaryStroke },
  surahOrnament: { width: 38, height: 38, alignItems: 'center' as const, justifyContent: 'center' as const },
  wordContext: { paddingVertical: 9, borderTopWidth: sanctuaryStroke, marginTop: 10 },
};

