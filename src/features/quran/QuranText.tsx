import React, { useMemo, useState } from 'react';
import { Platform, Text, View, type ViewStyle } from 'react-native';
import { requireNativeView } from 'expo';
import { softTajweed } from './readerAppearance';
import { readingDocument } from './readingDocument';

export function darkTajweedColor(lightColor: string) {
  const colors: Record<string, string> = { '#537FFF': '#78B8FF', '#4050FF': '#94A0FF', '#000EBC': '#8995FF', '#2144C1': '#91A8FF', '#DD0008': '#FF8176', '#D500B7': '#EE82DC', '#9400A8': '#D798E5', '#58B800': '#8DDB52', '#26BFFD': '#72D8FF', '#169777': '#70D3A3', '#169200': '#82D66D', '#929292': '#B7C0B8', '#A1A1A1': '#B7C0B8', '#AAAAAA': '#B7C0B8', '#EE741E': '#F2BC63', '#FF7E1E': '#F2BC63', '#9AAB72': '#C2CF8E' };
  return colors[lightColor.toUpperCase()] ?? '#D8E3D8';
}

type Props = {
  ayahs: { numberInSurah: number; text: string }[];
  colored: boolean; dark: boolean; mushaf?: boolean;
  presentation?: { color: string; textSize: number; lineHeight: number; centered?: boolean; openingSurah?: number; wash?: boolean };
  medallions?: { color: string; active?: number; animate?: boolean; onPress: (passageIndex: number) => void };
  onCanvasTap?: () => void;
  fitHeight?:number; justify?:boolean; scale?:number; focusedWord?: number; onWord?: (index: number, word: string) => void; style?: ViewStyle;
};
type NativeEvent<T> = T | { nativeEvent: T };
const payload = <T,>(event: NativeEvent<T>): T => 'nativeEvent' in (event as object) ? (event as { nativeEvent: T }).nativeEvent : event as T;
const NativeArabic = Platform.OS === 'android' ? requireNativeView<{
  document: string; textColor: string; highlightColor: string; textSize: number; lineHeight: number;
  fitHeight: number; justify: boolean; focusedWord: number; wordPressEnabled: boolean; style: ViewStyle;
  centered?: boolean; canvasTapEnabled?: boolean; markerColor?: string; activeMarker?: number; animateMarker?: boolean;
  onMedallion?: (event: NativeEvent<{ passageIndex: number }>) => void;
  onCanvasTap?: () => void;
  onContentSize: (event: NativeEvent<{ height: number; id: string }>) => void;
  onWord: (event: NativeEvent<{ index: number; word: string }>) => void;
}>('BarakahQuranText') : null;

export function QuranText({ ayahs, colored, dark, mushaf, fitHeight=0, justify=false, scale=1, focusedWord, onWord, style, presentation, medallions, onCanvasTap }: Props) {
  const textScale=Number.isFinite(scale)?Math.max(.8,Math.min(1.4,scale)):1;
  const [measurement, setMeasurement] = useState({ id: '', height: 60 });
  const color = presentation?.color ?? (dark ? '#EEE9D9' : '#293D31');
  const ornate = !!medallions;
  const openingSurah = presentation?.openingSurah;
  const wash = !!presentation?.wash;
  const document = useMemo(() => readingDocument(ayahs, colored, rule => {
    const mapped = dark ? darkTajweedColor(rule) : rule;
    return wash && rule !== '#9AAB72' ? softTajweed(mapped, color) : mapped;
  }, { openingSurah, ornate }), [ayahs, colored, dark, color, wash, openingSurah, ornate]);
  const nativeDocument = useMemo(() => JSON.stringify(document), [document]);
  const textSize = (presentation?.textSize ?? (mushaf ? 25 : 23)) * textScale;
  const lineHeight = (presentation?.lineHeight ?? (mushaf ? 50 : 46)) * textScale;
  return <View style={style}>
    {NativeArabic ? <NativeArabic
      fitHeight={fitHeight} justify={justify} document={nativeDocument} textColor={color} highlightColor={dark ? '#354333' : '#EDF2DF'}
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
    /> : <Text onPress={onCanvasTap} accessibilityLanguage="ar" style={{
      fontFamily: 'QuranArabic', fontSize: textSize, lineHeight, color,
      textAlign: presentation?.centered ? 'center' : justify ? 'justify' : 'right', writingDirection: 'rtl',
    }}>{medallions ? document.markers.map((marker, index) => <React.Fragment key={marker.start}>
      {document.text.slice(document.markers[index - 1]?.end ?? 0, marker.start)}
      <Text accessibilityRole="button" accessibilityLabel={`Play or pause ayah ${marker.label}`}
        onPress={event => { event.stopPropagation(); medallions.onPress(marker.passageIndex); }}
        style={{ color: medallions.color, fontSize: textSize * 0.74 }}>﴿{marker.label}﴾</Text>
      {index === document.markers.length - 1 ? document.text.slice(marker.end) : null}
    </React.Fragment>) : document.text}</Text>}
  </View>;
}