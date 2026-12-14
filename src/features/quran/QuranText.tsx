import React, { useMemo, useState } from 'react';
import { Platform, Text, View, type ViewStyle } from 'react-native';
import { requireNativeView } from 'expo';
import { arabicFontAsset, arabicTypography, sanctuaryTokens } from '@/theme/sanctuaryTokens';
import { softTajweed } from './readerAppearance';
import { readingDocument } from './readingDocument';

export { darkTajweedColor } from '@/theme/quranTajweed';
import { darkTajweedColor, defaultAyahMarkerColor } from '@/theme/quranTajweed';

type Props = {
  ayahs: { numberInSurah: number; text: string }[];
  colored: boolean; dark: boolean; mushaf?: boolean;
  presentation?: { color: string; textSize: number; lineHeight: number; centered?: boolean; openingSurah?: number; wash?: boolean };
  medallions?: { color: string; active?: number; animate?: boolean; onPress: (passageIndex: number) => void };
  onCanvasTap?: () => void;
  testID?: string;
  fitHeight?:number; fitLines?: number; justify?:boolean; scale?:number; focusedWord?: number; onWord?: (index: number, word: string) => void; style?: ViewStyle;
};
type NativeEvent<T> = T | { nativeEvent: T };
const payload = <T,>(event: NativeEvent<T>): T => 'nativeEvent' in (event as object) ? (event as { nativeEvent: T }).nativeEvent : event as T;
const NativeArabic = Platform.OS === 'android' ? requireNativeView<{
  testID?: string; document: string; fontAsset: string; textColor: string; highlightColor: string; textSize: number; lineHeight: number;
  fitHeight: number; fitLines: number; justify: boolean; focusedWord: number; wordPressEnabled: boolean; style: ViewStyle;
  centered?: boolean; canvasTapEnabled?: boolean; markerColor?: string; activeMarker?: number; animateMarker?: boolean;
  onMedallion?: (event: NativeEvent<{ passageIndex: number }>) => void;
  onCanvasTap?: () => void;
  onContentSize: (event: NativeEvent<{ height: number; id: string }>) => void;
  onWord: (event: NativeEvent<{ index: number; word: string }>) => void;
}>('BarakahQuranText') : null;

export function QuranText({ ayahs, colored, dark, mushaf, fitHeight=0, fitLines=0, justify=false, scale=1, focusedWord, onWord, style, presentation, medallions, onCanvasTap, testID }: Props) {
  const textScale=Number.isFinite(scale)?Math.max(.8,Math.min(1.4,scale)):1;
  const [measurement, setMeasurement] = useState({ id: '', height: 60 });
  const tokens = dark ? sanctuaryTokens.dark : sanctuaryTokens.light;
  const color = presentation?.color ?? tokens.inkPrimary;
  const ornate = !!medallions;
  const openingSurah = presentation?.openingSurah;
  const wash = !!presentation?.wash;
  const document = useMemo(() => readingDocument(ayahs, colored, rule => {
    if (rule === defaultAyahMarkerColor) return tokens.goldText;
    const mapped = dark ? darkTajweedColor(rule) : rule;
    return wash ? softTajweed(mapped, color) : mapped;
  }, { openingSurah, ornate }), [ayahs, colored, dark, color, tokens.goldText, wash, openingSurah, ornate]);
  const nativeDocument = useMemo(() => JSON.stringify(document), [document]);
  const textSize = (presentation?.textSize ?? (mushaf ? 25 : 23)) * textScale;
  const lineHeight = (presentation?.lineHeight ?? (mushaf ? 50 : 46)) * textScale;
  return <View style={style}>
    {NativeArabic ? <NativeArabic testID={testID}
      fitHeight={fitHeight} fitLines={fitLines} justify={justify} document={nativeDocument} fontAsset={arabicFontAsset} textColor={color} highlightColor={tokens.wordHighlight}
      textSize={textSize} lineHeight={lineHeight}
      focusedWord={focusedWord ?? -1} wordPressEnabled={!!onWord}
      {...(presentation?.centered || onCanvasTap || medallions ? {
        centered: !!presentation?.centered, canvasTapEnabled: !!onCanvasTap, onCanvasTap,
        markerColor: medallions?.color ?? color, activeMarker: medallions?.active ?? -1, animateMarker: !!medallions?.animate,
        onMedallion: (event: NativeEvent<{ passageIndex: number }>) => medallions?.onPress(payload(event).passageIndex),
      } : {})}
      style={{ width: '100%', height: measurement.id === document.id ? measurement.height : 60 }}
      onContentSize={(event: NativeEvent<{ height: number; id: string }>) => { const size = payload(event); if (size.id === document.id && size.height > 0) setMeasurement(size); }}
      onWord={(event: NativeEvent<{ index: number; word: string }>) => { const word = payload(event); onWord?.(word.index, word.word); }}
    /> : <Text testID={testID} onPress={onCanvasTap} accessibilityLanguage="ar" style={{
      ...arabicTypography, fontSize: textSize, lineHeight, color,
      textAlign: presentation?.centered ? 'center' : justify ? 'justify' : 'right',
    }}>{medallions ? document.markers.map((marker, index) => <React.Fragment key={marker.start}>
      {document.text.slice(document.markers[index - 1]?.end ?? 0, marker.start)}
      <Text accessibilityRole="button" accessibilityLabel={`Play or pause ayah ${marker.label}`}
        onPress={event => { event.stopPropagation(); medallions.onPress(marker.passageIndex); }}
        style={{ color: medallions.color, fontSize: textSize * 0.74 }}>﴿{marker.label}﴾</Text>
      {index === document.markers.length - 1 ? document.text.slice(marker.end) : null}
    </React.Fragment>) : document.text}</Text>}
  </View>;
}