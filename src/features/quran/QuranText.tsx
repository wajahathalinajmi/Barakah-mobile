import React, { useMemo, useState } from 'react';
import { Platform, Text, View, type ViewStyle } from 'react-native';
import { requireNativeView } from 'expo';
import { readingDocument } from './readingDocument';

export function darkTajweedColor(lightColor: string) {
  const colors: Record<string, string> = { '#537FFF': '#78B8FF', '#4050FF': '#94A0FF', '#000EBC': '#8995FF', '#2144C1': '#91A8FF', '#DD0008': '#FF8176', '#D500B7': '#EE82DC', '#9400A8': '#D798E5', '#58B800': '#8DDB52', '#26BFFD': '#72D8FF', '#169777': '#70D3A3', '#169200': '#82D66D', '#929292': '#B7C0B8', '#A1A1A1': '#B7C0B8', '#AAAAAA': '#B7C0B8', '#EE741E': '#F2BC63', '#FF7E1E': '#F2BC63', '#9AAB72': '#C2CF8E' };
  return colors[lightColor.toUpperCase()] ?? '#D8E3D8';
}

type Props = {
  ayahs: { numberInSurah: number; text: string }[];
  colored: boolean; dark: boolean; mushaf?: boolean;
  presentation?: { color: string; textSize: number; lineHeight: number };
  fitHeight?:number; justify?:boolean; scale?:number; focusedWord?: number; onWord?: (index: number, word: string) => void; style?: ViewStyle;
};
type NativeEvent<T> = T | { nativeEvent: T };
const payload = <T,>(event: NativeEvent<T>): T => 'nativeEvent' in (event as object) ? (event as { nativeEvent: T }).nativeEvent : event as T;
const NativeArabic = Platform.OS === 'android' ? requireNativeView<{
  document: string; textColor: string; highlightColor: string; textSize: number; lineHeight: number;
  fitHeight: number; justify: boolean; focusedWord: number; wordPressEnabled: boolean; style: ViewStyle;
  onContentSize: (event: NativeEvent<{ height: number; id: string }>) => void;
  onWord: (event: NativeEvent<{ index: number; word: string }>) => void;
}>('BarakahQuranText') : null;

export function QuranText({ ayahs, colored, dark, mushaf, fitHeight=0, justify=false, scale=1, focusedWord, onWord, style, presentation }: Props) {
  const textScale=Number.isFinite(scale)?Math.max(.8,Math.min(1.4,scale)):1;
  const document = useMemo(() => readingDocument(ayahs, colored, dark ? darkTajweedColor : undefined), [ayahs, colored, dark]);
  const [measurement, setMeasurement] = useState({ id: '', height: 60 });
  const color = presentation?.color ?? (dark ? '#EEE9D9' : '#293D31');
  const textSize = (presentation?.textSize ?? (mushaf ? 25 : 23)) * textScale;
  const lineHeight = (presentation?.lineHeight ?? (mushaf ? 50 : 46)) * textScale;
  return <View style={style}>
    {NativeArabic ? <NativeArabic
      fitHeight={fitHeight} justify={justify} document={JSON.stringify(document)} textColor={color} highlightColor={dark ? '#354333' : '#EDF2DF'}
      textSize={textSize} lineHeight={lineHeight}
      focusedWord={focusedWord ?? -1} wordPressEnabled={!!onWord}
      style={{ width: '100%', height: measurement.id === document.id ? measurement.height : 60 }}
      onContentSize={(event: NativeEvent<{ height: number; id: string }>) => { const size = payload(event); if (size.id === document.id && size.height > 0) setMeasurement(size); }}
      onWord={(event: NativeEvent<{ index: number; word: string }>) => { const word = payload(event); onWord?.(word.index, word.word); }}
    /> : <Text accessibilityLanguage="ar" style={{ fontFamily: 'QuranArabic', fontSize: textSize, lineHeight, color, textAlign: justify?'justify':'right', writingDirection: 'rtl' }}>{document.text}</Text>}
  </View>;
}