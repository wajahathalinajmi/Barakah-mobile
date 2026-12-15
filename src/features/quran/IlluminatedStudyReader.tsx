import React, { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { requireOptionalNativeModule } from 'expo';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { SanctuarySurface, SanctuarySurfaceFade } from '@/features/sanctuary/SanctuarySurface';
import { arabicTypography } from '@/theme/sanctuaryTokens';
import { SilkBookmarkRibbon } from '@/features/sanctuary/SilkBookmarkRibbon';
import { VectorIcon } from '@/features/sanctuary/VectorIcon';
import { sanctuaryStroke, sanctuaryThemes, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { QuranText } from './QuranText';
import { openingBismillah } from './readerAppearance';
import { QuranReaderEditorial, ReaderProse, type ReaderTafsir } from './QuranReaderEditorial';
import type { EditorialTranslation } from '@/services/quranEditorial';

export type StudyLayer = 'translation' | 'tafsir' | 'word' | 'arabic';
type Panel = 'mode' | 'jump' | 'settings' | 'translation' | 'tafsir';
export type Passage = {
  numberInSurah: number; text: string; translation?: string;
  surah?: { number: number; name: string };
};

type Props = {
  surahId: number;
  surahName?: string;
  surahArabic?: string;
  page?: { number: number; ayahs: Passage[]; activeIndex: number };
  transliteration?: string;
  onEditorial?: (showTafsir: boolean) => void;
  audio?: {
    playing: boolean; buffering?: boolean; progress: number; reciter: string; activeKey?: string;
    error?: string; onToggle: (index?: number) => void;
  };
  readingOptions?: ReactNode;
  ayahCount?: number;
  ayah?: Passage;
  layer: StudyLayer;
  loading: boolean;
  error: string;
  warning: string;
  textScale: number;
  tajweed: boolean;
  saved: boolean;
  word?: { word: string; index: number };
  tafsir: ReaderTafsir;
  comparisons?: readonly EditorialTranslation[];
  onWord: (index: number, word: string) => void;
  onLayer: (layer: StudyLayer) => void;
  onBack: () => void;
  onBookmark: () => void;
  onRetry: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  modeOptions: (close: () => void) => ReactNode;
  jumpOptions: (close: () => void) => ReactNode;
  settings: ReactNode;
};

export function StudyAction({ label, onPress, selected, accessibilityLabel, disabled }: {
  label: string; onPress: () => void; selected?: boolean; accessibilityLabel?: string; disabled?: boolean;
}) {
  const theme = useSanctuaryTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
    accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.action, { backgroundColor: pressed ? theme.elevated : 'transparent' }]}>
    <Text style={[typography.ui, styles.actionText, { color: disabled ? theme.secondary : theme.action }]}>{label}</Text>
  </Pressable>;
}

const pageFadeHeight = 24;

const layerOptions: readonly { id: StudyLayer; title: string }[] = [
  { id: 'translation', title: 'Translation' }, { id: 'tafsir', title: 'Tafsir' },
  { id: 'arabic', title: 'Arabic only' }, { id: 'word', title: 'Word focus' },
];

function CeremonialOpening({ name, id, compact }: {
  name: string; id: number; compact?: boolean;
}) {
  const theme = useSanctuaryTheme();
  if (id === 9) return null;
  const title = name.replace(/^سُ?ورَ?ةُ?\s+/u, '');
  return <View style={styles.opener} pointerEvents="none">
    <Text accessibilityLanguage="ar" style={[arabicTypography, styles.surahArabic,
      compact && styles.compactTitle, { color: theme.inkPrimary }]}>{`سُورَةُ ${title}`}</Text>
    {id !== 1 && <Text accessibilityLanguage="ar"
      style={[arabicTypography, styles.bismillah, compact && styles.compactBismillah,
        { color: theme.goldText }]}>{openingBismillah}</Text>}
  </View>;
}

function mushafSections(ayahs: Passage[], fallbackId: number) {
  const sections: { start: number; id: number; arabic?: string; ayahs: Passage[] }[] = [];
  ayahs.forEach((ayah, index) => {
    const id = ayah.surah?.number ?? fallbackId;
    const section = sections[sections.length - 1];
    if (section?.id === id) section.ayahs.push(ayah);
    else sections.push({ start: index, id, arabic: ayah.surah?.name, ayahs: [ayah] });
  });
  return sections;
}

export function IlluminatedStudyReader(props: Props) {
  const {
    surahId, surahName, surahArabic, ayahCount, ayah, page, audio, readingOptions, transliteration,
    layer, loading, error, warning, textScale, tajweed, saved, word, tafsir, comparisons, onEditorial,
    onWord, onLayer, onBack, onBookmark, onRetry, onPrevious, onNext, modeOptions, jumpOptions, settings,
  } = props;
  const theme = useSanctuaryTheme();
  const dark = theme === sanctuaryThemes.dark;
  const reduceMotion = useReducedMotion();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [editorialSize, setEditorialSize] = useState(17);
  const [immersive, setImmersive] = useState(false);
  const insets = useSafeAreaInsets();
  const [dockHeight, setDockHeight] = useState(56);
  const steadyInsets = useRef(insets);
  if (!immersive && insets.top > 0) steadyInsets.current = insets;
  const chrome = useSharedValue(1);
  const progress = useSharedValue(0);
  const chromeStyle = useAnimatedStyle(() => ({ opacity: chrome.value }));
  const progressStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  useEffect(() => {
    chrome.value = withTiming(immersive ? 0 : 1, { duration: reduceMotion ? 0 : 210 });
  }, [chrome, immersive, reduceMotion]);
  useEffect(() => {
    progress.value = withTiming(audio?.progress ?? 0, { duration: reduceMotion ? 0 : 250 });
  }, [audio?.progress, progress, reduceMotion]);
  useEffect(() => {
    if (!immersive || Platform.OS !== 'android') return;
    const native = requireOptionalNativeModule<{ setReaderImmersive: (enabled: boolean) => Promise<void> }>('BarakahQuranText');
    void native?.setReaderImmersive(true).catch(() => {});
    return () => { void native?.setReaderImmersive(false).catch(() => {}); };
  }, [immersive]);
  const toggleImmersion = () => setImmersive(value => !value);
  const close = () => { onEditorial?.(false); setPanel(null); };
  const openEditorial = (section: 'translation' | 'tafsir') => {
    onEditorial?.(section === 'tafsir');
    setPanel(section);
  };
  const turn = useRef({ onPrevious, onNext });
  turn.current = { onPrevious, onNext };
  const pager = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, gesture) => Math.abs(gesture.dx) > 24
      && Math.abs(gesture.dx) > 2 * Math.abs(gesture.dy),
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > 54) turn.current.onNext?.();
      else if (gesture.dx < -54) turn.current.onPrevious?.();
    },
  }), []);
  const passage = useMemo(() => ayah ? [ayah] : [], [ayah]);
  const verseKey = ayah ? `${surahId}:${ayah.numberInSurah}` : '';
  const heading = `${surahId} · ${surahName ?? 'Quran'}`;
  const meta = [typography.ui, styles.meta, { color: theme.inkMuted }];
  const title = panel === 'mode' ? 'Reading layers' : panel === 'jump' ? 'Jump' : 'Listening Sanctuary';
  const isEditorial = panel === 'translation' || panel === 'tafsir';
  const gold = theme.goldPrimary;
  const mutedIcon = theme.inkMuted;
  const dockBottom = steadyInsets.current.bottom;
  const pageTop = steadyInsets.current.top + 75;
  const pageFooterGap = pageFadeHeight + 10;
  const opening = !page && !!surahArabic && ayah?.numberInSurah === 1 && surahId !== 9;
  const active = audio?.activeKey === verseKey && audio?.playing;
  const sections = useMemo(() => page ? mushafSections(page.ayahs, surahId) : [], [page?.ayahs, surahId]);
  const a11y = {
    accessibilityElementsHidden: immersive,
    importantForAccessibility: immersive ? 'no-hide-descendants' as const : 'auto' as const,
    pointerEvents: immersive ? 'none' as const : 'box-none' as const,
  };

  return <SanctuarySurface>
    <StatusBar hidden={immersive} style={dark ? 'light' : 'dark'} />
    <SafeAreaView edges={['left', 'right']} style={styles.fill} testID="illuminated-study-reader">
      <Animated.View {...a11y} style={[styles.header, { top: steadyInsets.current.top }, chromeStyle]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Surah index" accessibilityHint={heading}
          onPress={onBack} style={styles.headerLink}>
          <Text numberOfLines={1} style={meta}>{heading}</Text>
        </Pressable>
        <Text accessibilityLiveRegion="polite" numberOfLines={1} style={[meta, styles.counter]}>
          {page ? `Page ${page.number} / 604` : ayah ? `${ayah.numberInSurah} / ${ayahCount}` : ''}
        </Text>
        {ayah && !loading && !error && <SilkBookmarkRibbon metallic saved={saved} onToggle={onBookmark} />}
      </Animated.View>
      <View style={[styles.fill, page && { marginBottom: dockBottom + dockHeight }]}
        {...pager.panHandlers}>
        <ScrollView key={page ? `page:${page.number}` : verseKey} showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.fillScroll} style={styles.fill}>
          <View style={[styles.canvas, page ? {
            paddingHorizontal: 14, paddingTop: pageTop, paddingBottom: pageFooterGap, justifyContent: 'flex-start',
          } : {
            paddingTop: steadyInsets.current.top + 62, paddingBottom: dockBottom + 75,
          }]} pointerEvents="box-none">
            <Pressable accessibilityRole="button" accessibilityLabel={immersive ? 'Show reader controls' : 'Hide reader controls'}
              accessibilityActions={[{ name: 'increment', label: page ? 'Next page' : 'Next ayah' },
                { name: 'decrement', label: page ? 'Previous page' : 'Previous ayah' }]}
              onAccessibilityAction={({ nativeEvent }) => nativeEvent.actionName === 'increment' ? onNext?.() : onPrevious?.()}
              onPress={toggleImmersion} style={StyleSheet.absoluteFill} />
            {loading ? <View pointerEvents="none" style={styles.center} accessibilityLiveRegion="polite">
              <ActivityIndicator color={theme.action} /><Text style={meta}>Loading verified Quran text…</Text>
            </View> : error || !ayah ? <View style={styles.center} accessibilityLiveRegion="polite" pointerEvents="box-none">
              <ReaderProse centered>{error || 'The passage is unavailable.'}</ReaderProse>
              <StudyAction label="Try again" onPress={onRetry} />
            </View> : <View style={[styles.verse, page && styles.mushafVerse]} pointerEvents="box-none">
              {page ? sections.map(section => {
                const openSurah = section.ayahs[0].numberInSurah === 1 && !!section.arabic && section.id !== 9;
                const oneSection = sections.length === 1;
                return <View key={section.id} pointerEvents="box-none">
                  {openSurah && <CeremonialOpening name={section.arabic!} id={section.id} compact />}
                  <QuranText testID={oneSection ? 'mushaf-page-arabic' : undefined} ayahs={section.ayahs} colored={tajweed} dark={dark} scale={textScale} mushaf
                    onCanvasTap={toggleImmersion}
                    medallions={{ color: theme.goldText, active: active ? page.activeIndex - section.start : -1, animate: !reduceMotion,
                      onPress: index => audio?.onToggle(section.start + index) }}
                    presentation={{ color: theme.inkPrimary, textSize: 23, lineHeight: 46,
                      wash: true, openingSurah: openSurah ? section.id : undefined }} />
                </View>;
              }) : <>
                {opening && <CeremonialOpening name={surahArabic!} id={surahId} />}
                <QuranText ayahs={passage} colored={tajweed} dark={dark} scale={textScale}
                  onCanvasTap={toggleImmersion} onWord={layer === 'word' ? onWord : undefined}
                  focusedWord={word?.index} medallions={{ color: theme.goldText, active: active ? 0 : -1,
                    animate: !reduceMotion, onPress: () => audio?.onToggle(0) }}
                  presentation={{ color: theme.inkPrimary, textSize: 30, lineHeight: 64, centered: true,
                    wash: true, openingSurah: opening ? surahId : undefined }} />
              </>}
              {!page && layer !== 'arabic' && <View style={styles.study} pointerEvents="box-none">
                {layer === 'word' && <View style={styles.center} pointerEvents="none">
                  <Text style={meta}>{word ? `Word ${word.index + 1}` : 'Tap an Arabic word to focus it.'}</Text>
                  {word && <Text accessibilityLanguage="ar" style={[arabicTypography, { color: theme.ink, fontSize: 24 }]}>{word.word}</Text>}
                </View>}
                {layer === 'tafsir' ? <>
                  <Pressable accessibilityRole="button" accessibilityLabel="Open full tafsir"
                    onPress={() => openEditorial('tafsir')} style={styles.action}>
                    <Text style={[typography.ui, styles.kicker, { color: theme.secondary }]}>Tafsir <Text style={{ color: theme.goldText }}>↗</Text></Text>
                  </Pressable>
                  {tafsir.error ? <StudyAction label="Retry tafsir" onPress={tafsir.onRetry} /> :
                    tafsir.loading || !tafsir.text ? <ActivityIndicator accessibilityLabel="Loading tafsir" color={theme.action} /> :
                    <Text pointerEvents="none" numberOfLines={3} style={[typography.editorial, styles.preview, { color: theme.inkTranslation }]}>
                      {tafsir.text.split(/\n\s*\n/)[0]}
                    </Text>}
                </> : <>
                  <Pressable accessibilityRole="button" accessibilityLabel="Open full translation"
                    onPress={() => openEditorial('translation')} style={[styles.action, styles.inlineLabel]}>
                    <Text style={[typography.ui, styles.kicker, { color: theme.inkMuted }]}>Translation <Text style={{ color: theme.goldText }}>↗</Text></Text>
                  </Pressable>
                  {!!ayah.translation && <View pointerEvents="none"><ReaderProse centered>{ayah.translation}</ReaderProse></View>}
                </>}
                {!!transliteration && <Text pointerEvents="none" style={[meta, styles.transliteration]}>{transliteration}</Text>}
                {!!warning && <View style={styles.center}><Text style={meta}>{warning}</Text><StudyAction label="Retry meaning" onPress={onRetry} /></View>}
              </View>}
            </View>}
          </View>
        </ScrollView>
      </View>
      {page && immersive && <View pointerEvents="none" style={[styles.immersiveFoot, { bottom: dockBottom + 12 }]}>
        <Text style={[meta, styles.kicker]}>{`PAGE ${page.number}`}</Text>
      </View>}
      <Animated.View {...a11y} style={[styles.footer, { bottom: dockBottom }, chromeStyle]}
        onLayout={page ? ({ nativeEvent }) => setDockHeight(nativeEvent.layout.height) : undefined}>
        {page && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top: -pageFadeHeight, bottom: -dockBottom }]}>
          <SanctuarySurfaceFade height={pageFadeHeight} />
        </View>}
        {!!audio?.error && <Text accessibilityLiveRegion="polite" style={[meta, { color: theme.error }]}>{audio.error}</Text>}
        {(audio?.playing || audio?.buffering) && <StudyAction label={audio.reciter}
          accessibilityLabel="Open Listening Sanctuary" onPress={() => setPanel('settings')} />}
        <View style={styles.dock}>
          <Pressable accessibilityRole="button" accessibilityLabel="Reading layers" style={styles.dockAction} onPress={() => setPanel('mode')}>
            <View style={[styles.layersRing, { borderColor: theme.hairline }]}>
              <VectorIcon name="layers" size={21} stroke={1.65} color={panel === 'mode' ? gold : mutedIcon} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Jump" style={styles.dockAction} onPress={() => setPanel('jump')}>
            <VectorIcon name="jump" size={25} stroke={1.75} color={panel === 'jump' ? gold : mutedIcon} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={active ? 'Pause recitation' : 'Play recitation'}
            accessibilityHint="Long press for Listening Sanctuary" accessibilityActions={[{ name: 'longpress', label: 'Open Listening Sanctuary' }]}
            onAccessibilityAction={() => setPanel('settings')} onLongPress={() => setPanel('settings')}
            style={styles.dockAction} onPress={() => audio?.onToggle()}>
            <VectorIcon name="listen" size={24} stroke={1.75} color={audio?.playing || panel === 'settings' ? gold : mutedIcon} />
          </Pressable>
        </View>
        {!!audio?.activeKey && <Animated.View pointerEvents="none"
          style={[styles.progress, { backgroundColor: gold }, progressStyle]} />}
      </Animated.View>
    </SafeAreaView>
    <Modal visible={panel !== null} presentationStyle="fullScreen" animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <SafeAreaProvider>
        <SanctuarySurface>
          <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.fill}>
            {isEditorial ? <QuranReaderEditorial mode={panel} heading={heading} surahId={surahId}
              ayah={ayah} loading={loading} error={error} tafsir={tafsir} textScale={textScale} tajweed={tajweed}
              size={editorialSize} onSize={setEditorialSize} onClose={close} onRetry={onRetry}
              onPrevious={onPrevious} onNext={onNext} comparisons={comparisons} /> : <>
              <View style={styles.panelHeader}>
                <StudyAction label="‹ Back" accessibilityLabel="Back to ayah" onPress={close} />
                <View style={styles.panelHeading}>
                  <Text accessibilityRole="header" accessibilityLabel={title}
                    style={[typography.ui, styles.kicker, { color: theme.action }]}>{title}</Text>
                </View>
                <View style={styles.panelHeaderSpacer} />
              </View>
              <ScrollView key={panel} keyboardShouldPersistTaps="handled" style={styles.fill} contentContainerStyle={styles.panelBody}>
                {panel === 'mode' && <>
                  {modeOptions(close)}
                  {!page && layerOptions.map(option => <StudyAction key={option.id}
                    label={option.title} selected={option.id === layer} onPress={() => { onLayer(option.id); close(); }} />)}
                  {readingOptions}
                </>}
                {panel === 'jump' && jumpOptions(close)}
                {panel === 'settings' && settings}
              </ScrollView>
            </>}
          </SafeAreaView>
        </SanctuarySurface>
      </SafeAreaProvider>
    </Modal>
  </SanctuarySurface>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  action: { minWidth: 48, minHeight: 48, alignSelf: 'flex-start', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  actionText: { fontSize: 13, lineHeight: 20 },
  header: { position: 'absolute', left: 0, right: 0, zIndex: 2, flexDirection: 'row', alignItems: 'center', paddingLeft: 21, paddingRight: 67 },
  headerLink: { minWidth: 48, minHeight: 48, maxWidth: '65%', justifyContent: 'center', flexShrink: 1 },
  counter: { marginLeft: 'auto', paddingLeft: 8, textAlign: 'right' },
  fillScroll: { flexGrow: 1 },
  opener: { alignItems: 'center', marginBottom: 5 },
  surahArabic: { fontSize: 28, lineHeight: 43, textAlign: 'center' },
  bismillah: { fontSize: 20, lineHeight: 32, textAlign: 'center' },
  compactTitle: { fontSize: 22, lineHeight: 32 },
  compactBismillah: { fontSize: 17, lineHeight: 27 },
  immersiveFoot: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  layersRing: { width: 34, height: 34, borderRadius: 17, borderWidth: sanctuaryStroke, alignItems: 'center', justifyContent: 'center' },
  meta: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  canvas: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 26 },
  verse: { width: '100%', maxWidth: 460, alignSelf: 'center' },
  mushafVerse: { maxWidth: '100%' },
  study: { marginTop: 18, alignItems: 'center', alignSelf: 'center', width: '100%', maxWidth: 326 },
  preview: { fontSize: 15.5, lineHeight: 25, textAlign: 'center' },
  center: { alignItems: 'center', gap: 8 },
  footer: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingBottom: 8, zIndex: 2 },
  dock: { flexDirection: 'row', width: '100%', maxWidth: 370, justifyContent: 'space-evenly' },
  dockAction: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  progress: { position: 'absolute', left: 0, bottom: 0, height: sanctuaryStroke },
  inlineLabel: { alignSelf: 'center' },
  transliteration: { marginTop: 12 },
  panelHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  panelHeading: { flex: 1, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4 },
  panelHeaderSpacer: { width: 60 },
  panelBody: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 28, gap: 14 },
  kicker: { fontSize: 11, lineHeight: 17, textTransform: 'uppercase', letterSpacing: 1.4 },
});
