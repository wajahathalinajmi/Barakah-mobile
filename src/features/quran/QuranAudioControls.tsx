import React, { useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import { sanctuaryStroke, typography } from '@/features/sanctuary/material';
import { useQuranColors as useColors } from './useQuranColors';

const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export function QuranAudioControls({ playing, currentTime, duration, enabled, onToggle, onSeek, buffering=false, error, bare=false }: {
  bare?: boolean; buffering?:boolean; error?:string|null; playing: boolean; currentTime: number; duration: number; enabled: boolean;
  onToggle: () => void; onSeek: (seconds: number) => void;
}) {
  const c = useColors();
  const seekWidth = useRef(1);
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', borderTopWidth: bare ? 0 : sanctuaryStroke, borderColor: c.line, minHeight: 48, marginBottom: 12 }}>
    <Pressable disabled={!enabled} accessibilityRole="button" accessibilityLabel={playing ? 'Pause recitation' : 'Resume recitation'} onPress={onToggle} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 14, color: enabled ? c.accent : c.muted }}>{playing ? 'Ⅱ' : '▶'}</Text></Pressable>
    <Text style={{ color: c.muted, fontFamily: typography.ui.fontFamily, fontSize: 9 }}>{error?'Audio unavailable':buffering?'Loading…':`${time(currentTime)} / ${time(duration)}`}</Text>
    <Pressable disabled={!enabled || duration <= 0} accessibilityRole="adjustable" accessibilityLabel="Recitation position" accessibilityValue={{ min: 0, max: Math.ceil(duration), now: Math.floor(currentTime) }} accessibilityActions={[{ name: 'increment', label: 'Forward ten seconds' }, { name: 'decrement', label: 'Back ten seconds' }]} onAccessibilityAction={({ nativeEvent }) => onSeek(Math.max(0, Math.min(duration, currentTime + (nativeEvent.actionName === 'increment' ? 10 : -10))))} onLayout={(event) => { seekWidth.current = event.nativeEvent.layout.width; }} onPress={(event) => onSeek(Math.min(duration, Math.max(0, event.nativeEvent.locationX / seekWidth.current * duration)))} style={{ flex: 1, minWidth: 48, minHeight: 48, justifyContent: 'center' }}>
      <View pointerEvents="none" style={{ height: sanctuaryStroke, backgroundColor: c.muted }}><View style={{ height: 2, width: `${duration > 0 ? Math.min(100, currentTime / duration * 100) : 0}%`, backgroundColor: c.accent }} /></View>
    </Pressable>
  </View>;
}
