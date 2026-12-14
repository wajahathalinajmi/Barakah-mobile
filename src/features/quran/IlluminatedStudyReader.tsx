import React, { useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Linking, Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useReducedMotion } from '@/components/ScrollTools';
import { ArchivalSurface } from '@/features/sanctuary/ArchivalSurface';
import { SilkBookmarkRibbon } from '@/features/sanctuary/SilkBookmarkRibbon';
import { UnifiedBookDock } from '@/features/sanctuary/UnifiedBookDock';
import { sanctuaryStroke, sanctuaryThemes, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { QuranText } from './QuranText';

export type StudyLayer = 'translation' | 'tafsir' | 'word';
type Panel = 'mode' | 'jump' | 'settings' | 'translation' | 'tafsir';
type Passage = { numberInSurah: number; text: string; translation?: string };

type Props = {
  surahId: number;
  surahName?: string;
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
  tafsir: { text: string; loading: boolean; error: string; onRetry: () => void };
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

function StudyProse({ children, size = 16.5, lineHeight = 26, centered = false }: {
  children: string; size?: number; lineHeight?: number; centered?: boolean;
}) {
  const theme = useSanctuaryTheme();
  // A rendered spacing substitution keeps the honorific with the preceding name.
  const display = children.replace(/(\S) +(?=ﷺ)/gu, '$1\u00a0');
  return <Text selectable style={[typography.editorial, { color: theme.ink, fontSize: size, lineHeight,
    textAlign: centered ? 'center' : 'left', writingDirection: 'ltr' }]}>{display}</Text>;
}

const layerOptions: readonly { id: StudyLayer; title: string }[] = [
  { id: 'translation', title: 'Translation' }, { id: 'tafsir', title: 'Tafsir' }, { id: 'word', title: 'Word focus' },
];

export function IlluminatedStudyReader(props: Props) {
  const {
    surahId, surahName, ayahCount, ayah, layer, loading, error, warning, textScale, tajweed, saved, word, tafsir,
    onWord, onLayer, onBack, onBookmark, onRetry, onPrevious, onNext, modeOptions, jumpOptions, settings,
  } = props;
  const theme = useSanctuaryTheme();
  const dark = theme === sanctuaryThemes.dark;
  const reduceMotion = useReducedMotion();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [editorialSize, setEditorialSize] = useState(17);
  const close = () => setPanel(null);
  const turn = useRef({ onPrevious, onNext });
  turn.current = { onPrevious, onNext };
  const pager = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 24
      && Math.abs(gesture.dx) > 2 * Math.abs(gesture.dy),
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > 54) turn.current.onNext?.();
      else if (gesture.dx < -54) turn.current.onPrevious?.();
    },
  }), []);
  const passage = useMemo(() => ayah ? [ayah] : [], [ayah]);
  const verseKey = ayah ? `${surahId}:${ayah.numberInSurah}` : '';
  const heading = `${surahId} · ${surahName ?? 'Quran'}`;
  const meta = [typography.ui, styles.meta, { color: theme.secondary }];
  const title = panel === 'translation' ? 'Full translation' : panel === 'tafsir' ? 'Full tafsir'
    : panel === 'mode' ? 'Mode' : panel === 'jump' ? 'Jump' : 'Audio & settings';
  const isEditorial = panel === 'translation' || panel === 'tafsir';
  const paper = {
    background: theme.background,
    ambient: [dark ? 'rgba(94,125,105,0.11)' : 'rgba(224,192,128,0.09)', 'rgba(0,0,0,0)'],
    grainOpacity: dark ? 0 : 0.025,
  };

  return <ArchivalSurface paper={paper} grain={82}>
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.fill} testID="illuminated-study-reader">
      <View style={styles.header}>
        <View style={styles.back}><StudyAction label="‹ Index" accessibilityLabel="Back to Surah index" onPress={onBack} /></View>
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={meta}>{heading}</Text>
          {ayah && <Text accessibilityLiveRegion="polite" style={meta}>{ayah.numberInSurah} / {ayahCount}</Text>}
        </View>
        {ayah && !loading && !error && <SilkBookmarkRibbon saved={saved} onToggle={onBookmark} />}
      </View>
      <View style={styles.fill} {...pager.panHandlers}>
        <ScrollView key={verseKey} contentContainerStyle={styles.canvas} style={styles.fill}>
          {loading ? <View style={styles.center} accessibilityLiveRegion="polite">
            <ActivityIndicator color={theme.action} /><Text style={meta}>Loading verified Quran text…</Text>
          </View> : error || !ayah ? <View style={styles.center} accessibilityLiveRegion="polite">
            <StudyProse centered>{error || 'The passage is unavailable.'}</StudyProse>
            <StudyAction label="Try again" onPress={onRetry} />
          </View> : <View style={styles.verse}>
            <QuranText ayahs={passage} colored={tajweed} dark={dark} scale={textScale} onWord={onWord}
              focusedWord={word?.index} presentation={{ color: theme.ink, textSize: 31, lineHeight: 60 }} />
            <View style={styles.study}>
              {layer === 'word' && <View style={styles.center}>
                <Text style={meta}>{word ? `Word ${word.index + 1}` : 'Tap an Arabic word to focus it.'}</Text>
                {word && <Text accessibilityLanguage="ar" style={[typography.arabic, { color: theme.ink, fontSize: 24 }]}>{word.word}</Text>}
              </View>}
              {layer === 'tafsir' ? <>
                <StudyAction label="Tafsir Ibn Kathir ↗" accessibilityLabel="Open full tafsir" onPress={() => setPanel('tafsir')} />
                {tafsir.error ? <StudyAction label="Retry tafsir" onPress={tafsir.onRetry} /> :
                  tafsir.loading || !tafsir.text ? <ActivityIndicator accessibilityLabel="Loading tafsir" color={theme.action} /> :
                  <Text numberOfLines={3} style={[typography.editorial, styles.preview, { color: theme.ink }]}>
                    {tafsir.text.split(/\n\s*\n/)[0]}
                  </Text>}
              </> : <>
                {!!ayah.translation && <StudyAction label="Saheeh International ↗" accessibilityLabel="Open full translation" onPress={() => setPanel('translation')} />}
                {!!ayah.translation && <StudyProse centered>{ayah.translation}</StudyProse>}
              </>}
              {!!warning && <View style={styles.center}><Text style={meta}>{warning}</Text><StudyAction label="Retry meaning" onPress={onRetry} /></View>}
            </View>
          </View>}
        </ScrollView>
      </View>
      <View style={styles.turn}>
        <StudyAction label="‹" accessibilityLabel="Previous ayah" disabled={!onPrevious} onPress={() => onPrevious?.()} />
        <StudyAction label="›" accessibilityLabel="Next ayah" disabled={!onNext} onPress={() => onNext?.()} />
      </View>
      <UnifiedBookDock controls={[
        { id: 'mode', label: 'Mode', onPress: () => setPanel('mode') },
        { id: 'jump', label: 'Jump', onPress: () => setPanel('jump') },
        { id: 'audio', label: 'Audio & settings', onPress: () => setPanel('settings') },
      ]} />
    </SafeAreaView>
    <Modal visible={panel !== null} presentationStyle="fullScreen" animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <SafeAreaProvider>
        <ArchivalSurface elevated grain={82}>
          <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.fill}>
            <View style={[styles.panelHeader, { borderBottomColor: theme.hairline }]}>
              <StudyAction label="‹ Back" accessibilityLabel="Back to ayah" onPress={close} />
              <View style={styles.panelHeading}>
                <Text accessibilityRole="header" accessibilityLabel={title} style={[typography.ui, styles.kicker, { color: theme.action }]}>{title}</Text>
                {isEditorial && ayah && <Text style={meta}>{heading} · Ayah {ayah.numberInSurah}</Text>}
              </View>
              <View style={styles.panelHeaderSpacer} />
            </View>
            <ScrollView key={panel} keyboardShouldPersistTaps="handled" style={styles.fill} contentContainerStyle={styles.panelBody}>
              {panel === 'mode' && <>
                {modeOptions(close)}
                {layerOptions.map(option => <StudyAction key={option.id}
                  label={option.title} selected={option.id === layer} onPress={() => { onLayer(option.id); close(); }} />)}
              </>}
              {panel === 'jump' && jumpOptions(close)}
              {panel === 'settings' && settings}
              {isEditorial && ayah && <>
                <QuranText ayahs={passage} colored={tajweed} dark={dark} scale={textScale}
                  presentation={{ color: theme.ink, textSize: 27, lineHeight: 54 }} />
                <View accessibilityElementsHidden importantForAccessibility="no"
                  style={[styles.ornament, { borderColor: theme.hairline }]} />
                {panel === 'translation' ? <>
                  <Text style={[typography.ui, styles.kicker, { color: theme.action }]}>Saheeh International</Text>
                  {!!ayah.translation && <StudyProse size={editorialSize + 4} lineHeight={Math.round((editorialSize + 4) * 1.65)}>{ayah.translation}</StudyProse>}
                  <Text style={meta}>English meaning · Al Quran Cloud</Text>
                </> : <>
                  <Text style={[typography.ui, styles.kicker, { color: theme.action }]}>Tafsir Ibn Kathir</Text>
                  <Text style={meta}>Abridged English · Quran.com indexes some commentary to a group of ayahs.</Text>
                  {tafsir.error ? <View accessibilityLiveRegion="polite">
                    <StudyProse>{tafsir.error}</StudyProse><StudyAction label="Retry tafsir" onPress={tafsir.onRetry} />
                  </View> : tafsir.loading || !tafsir.text ?
                    <ActivityIndicator accessibilityLabel="Loading Ibn Kathir commentary" color={theme.action} /> :
                    tafsir.text.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) =>
                      <StudyProse key={index} size={editorialSize} lineHeight={Math.round(editorialSize * 1.85)}>{paragraph.trim()}</StudyProse>)}
                  <Pressable accessibilityRole="link" style={styles.action}
                    onPress={() => void Linking.openURL(`https://quran.com/${verseKey.replace(':', '/')}/tafsirs/en-tafisr-ibn-kathir`)}>
                    <Text style={[typography.ui, styles.actionText, { color: theme.action }]}>Source on Quran.com ↗</Text>
                  </Pressable>
                </>}
              </>}
            </ScrollView>
            {isEditorial && <View style={[styles.editorialControls, { borderTopColor: theme.hairline }]}>
              <StudyAction label="A−" accessibilityLabel="Decrease editorial text size" disabled={editorialSize <= 14}
                onPress={() => setEditorialSize(size => size - 1)} />
              <StudyAction label="A+" accessibilityLabel="Increase editorial text size" disabled={editorialSize >= 22}
                onPress={() => setEditorialSize(size => size + 1)} />
            </View>}
          </SafeAreaView>
        </ArchivalSurface>
      </SafeAreaProvider>
    </Modal>
  </ArchivalSurface>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  action: { minWidth: 48, minHeight: 48, alignSelf: 'flex-start', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  actionText: { fontSize: 13, lineHeight: 20 },
  header: { minHeight: 68, flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 18 },
  back: { flex: 1 },
  heading: { flex: 2, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 5, marginRight: 60 },
  meta: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  canvas: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 26, paddingTop: 12, paddingBottom: 40 },
  verse: { width: '100%', maxWidth: 460, alignSelf: 'center' },
  study: { marginTop: 18, alignItems: 'center', alignSelf: 'center', width: '100%', maxWidth: 326 },
  preview: { fontSize: 15.5, lineHeight: 25, textAlign: 'center' },
  center: { alignItems: 'center', gap: 8 },
  turn: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22 },
  panelHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderBottomWidth: sanctuaryStroke },
  panelHeading: { flex: 1, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4 },
  panelHeaderSpacer: { width: 60 },
  editorialControls: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 18, borderTopWidth: sanctuaryStroke },
  panelBody: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 28, gap: 14 },
  kicker: { fontSize: 11, lineHeight: 17, textTransform: 'uppercase', letterSpacing: 1.4 },
  ornament: { borderTopWidth: sanctuaryStroke, width: 52, alignSelf: 'center', marginVertical: 8 },
});
