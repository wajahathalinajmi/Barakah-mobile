import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { sanctuaryStroke, sanctuaryThemes, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { VectorIcon } from '@/features/sanctuary/VectorIcon';
import { loadEditorialTranslations, type EditorialTranslation, type TafsirBlock } from '@/services/quranEditorial';
import { QuranText } from './QuranText';
import type { Passage } from './IlluminatedStudyReader';

export type ReaderTafsir = {
  text: string;
  blocks?: readonly TafsirBlock[];
  loading: boolean;
  error: string;
  onRetry: () => void;
};

export function ReaderProse({ children, size = 16.5, lineHeight = 26, centered = false }: {
  children: string; size?: number; lineHeight?: number; centered?: boolean;
}) {
  const theme = useSanctuaryTheme();
  const display = children.replace(/(\S) +(?=ﷺ)/gu, '$1\u00a0');
  return <Text selectable style={[typography.editorial, {
    color: theme.inkTranslation, fontSize: size, lineHeight,
    textAlign: centered ? 'center' : 'left', writingDirection: 'ltr',
  }]}>{display}</Text>;
}

function EditorialButton({ label, accessibilityLabel, onPress }: {
  label: string; accessibilityLabel?: string; onPress?: () => void;
}) {
  const theme = useSanctuaryTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
    accessibilityState={{ disabled: !onPress }} disabled={!onPress} onPress={onPress} style={styles.button}>
    <Text style={[typography.ui, styles.buttonLabel, { color: onPress ? theme.action : theme.inkMuted }]}>{label}</Text>
  </Pressable>;
}

function SectionLabel({ children }: { children: string }) {
  const theme = useSanctuaryTheme();
  return <Text accessibilityRole="header" accessibilityLabel={children} style={[typography.ui, styles.kicker, { color: theme.goldText }]}>{children}</Text>;
}

function ComparativeTranslations({ surahId, ayah, size, sample }: {
  surahId: number; ayah: number; size: number; sample?: readonly EditorialTranslation[];
}) {
  const theme = useSanctuaryTheme();
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ translations: EditorialTranslation[]; error: boolean }>();

  useEffect(() => {
    if (sample) return;
    const controller = new AbortController();
    setResult(undefined);
    loadEditorialTranslations(surahId, ayah, controller.signal).then(
      translations => { if (!controller.signal.aborted) setResult({ translations, error: false }); },
      () => { if (!controller.signal.aborted) setResult({ translations: [], error: true }); },
    );
    return () => controller.abort();
  }, [surahId, ayah, retry, sample]);

  if (!sample && !result) return <ActivityIndicator accessibilityLabel="Loading comparative translations" color={theme.action} />;
  if (result?.error) return <View accessibilityLiveRegion="polite">
    <ReaderProse>Comparative translations are unavailable.</ReaderProse>
    <EditorialButton label="Retry translations" onPress={() => setRetry(value => value + 1)} />
  </View>;

  return <>{(sample ?? result?.translations)?.map(translation =>
    <View key={translation.edition} style={[styles.comparative, { borderColor: theme.hairline }]}>
      <SectionLabel>{translation.translator}</SectionLabel>
      <ReaderProse size={size} lineHeight={Math.round(size * 1.65)}>{translation.text}</ReaderProse>
    </View>
  )}</>;
}

type Props = {
  mode: 'translation' | 'tafsir';
  heading: string;
  surahId: number;
  ayah?: Passage;
  loading: boolean;
  error: string;
  tafsir: ReaderTafsir;
  textScale: number;
  tajweed: boolean;
  size: number;
  onSize: (size: number) => void;
  onClose: () => void;
  onRetry: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  comparisons?: readonly EditorialTranslation[];
};

export function QuranReaderEditorial({
  mode, heading, surahId, ayah, loading, error, tafsir, textScale, tajweed, size,
  onSize, onClose, onRetry, onPrevious, onNext, comparisons,
}: Props) {
  const theme = useSanctuaryTheme();
  const arabic = useMemo(() => ayah ? [ayah] : [], [ayah]);
  const title = mode === 'translation' ? 'Full translation' : 'Full tafsir';
  const verseKey = `${surahId}:${ayah?.numberInSurah ?? ''}`;
  const tafsirBlocks = tafsir.blocks ?? tafsir.text.split(/\n\s*\n/).filter(Boolean)
    .map(text => ({ kind: 'prose' as const, text: text.trim() }));

  return <>
    <View style={styles.header}>
      <View style={styles.headerRail}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to ayah" onPress={onClose} style={styles.backButton}>
          <VectorIcon name="back" size={20} color={theme.action} />
        </Pressable>
      </View>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={[typography.ui, styles.headingLabel, { color: theme.inkPrimary }]}>
          {ayah ? `${heading} · Ayah ${ayah.numberInSurah}` : heading}
        </Text>
        <Text accessibilityLabel={title} style={[typography.ui, styles.kicker, styles.mode, { color: theme.goldText }]}>{title}</Text>
      </View>
      <View style={styles.headerRail}>
        <EditorialButton label="A−" accessibilityLabel="Decrease editorial text size" onPress={size > 14 ? () => onSize(size - 1) : undefined} />
        <EditorialButton label="A+" accessibilityLabel="Increase editorial text size" onPress={size < 22 ? () => onSize(size + 1) : undefined} />
      </View>
    </View>
    <ScrollView key={`${mode}:${verseKey}`} style={styles.fill} contentContainerStyle={styles.body}>
      {loading ? <ActivityIndicator accessibilityLabel="Loading ayah" color={theme.action} />
        : !ayah ? <View accessibilityLiveRegion="polite">
          <ReaderProse>{error || 'The passage is unavailable.'}</ReaderProse>
          <EditorialButton label="Try again" onPress={onRetry} />
        </View> : <>
          <QuranText ayahs={arabic} colored={tajweed} dark={theme === sanctuaryThemes.dark} scale={textScale}
            presentation={{ color: theme.inkPrimary, textSize: 27, lineHeight: 54, centered: true }} />
          <View style={styles.divider} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={[styles.rule, { backgroundColor: theme.hairline }]} />
            <Text style={[styles.ornament, { color: theme.goldText }]}>✦</Text>
            <View style={[styles.rule, { backgroundColor: theme.hairline }]} />
          </View>
          {mode === 'translation' ? <>
            {ayah.translation ? <>
              <ReaderProse size={size + 4} lineHeight={Math.round((size + 4) * 1.65)}>{ayah.translation}</ReaderProse>
              <SectionLabel>Saheeh International</SectionLabel>
            </> : <EditorialButton label="Retry Saheeh International translation" onPress={onRetry} />}
            <ComparativeTranslations key={verseKey} surahId={surahId} ayah={ayah.numberInSurah} size={size} sample={comparisons} />
          </> : <>
            <SectionLabel>Tafsir Ibn Kathir</SectionLabel>
            {tafsir.error ? <View accessibilityLiveRegion="polite">
              <ReaderProse>{tafsir.error}</ReaderProse>
              <EditorialButton label="Retry tafsir" onPress={tafsir.onRetry} />
            </View> : tafsir.loading || !tafsir.text ?
              <ActivityIndicator accessibilityLabel="Loading Ibn Kathir commentary" color={theme.action} /> :
              tafsirBlocks.map((block, index) => block.kind === 'heading'
                ? <SectionLabel key={index}>{block.text}</SectionLabel>
                : <ReaderProse key={index} size={size} lineHeight={Math.round(size * 1.85)}>{block.text}</ReaderProse>)}
            <Pressable accessibilityRole="link" style={styles.button}
              onPress={() => void Linking.openURL(`https://quran.com/${surahId}/${ayah.numberInSurah}/tafsirs/en-tafisr-ibn-kathir`)}>
              <Text style={[typography.ui, styles.buttonLabel, { color: theme.action }]}>Source on Quran.com ↗</Text>
            </Pressable>
          </>}
        </>}
    </ScrollView>
    <View style={styles.footer}>
      <EditorialButton label="← Previous Ayah" accessibilityLabel="Previous Ayah" onPress={onPrevious} />
      <EditorialButton label="Next Ayah →" accessibilityLabel="Next Ayah" onPress={onNext} />
    </View>
  </>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 58, paddingHorizontal: 6 },
  headerRail: { width: 96, flexDirection: 'row' },
  heading: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 6 },
  headingLabel: { fontSize: 13, lineHeight: 17, textAlign: 'center' },
  kicker: { fontSize: 10, lineHeight: 16, textTransform: 'uppercase', letterSpacing: 1.3 },
  mode: { textAlign: 'center' },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  button: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  buttonLabel: { fontSize: 13, lineHeight: 20 },
  body: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 25, paddingVertical: 24, gap: 13 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 8 },
  rule: { flex: 1, height: sanctuaryStroke },
  ornament: { fontSize: 13, lineHeight: 18 },
  comparative: { borderTopWidth: sanctuaryStroke, paddingTop: 13, gap: 6 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18 },
});
