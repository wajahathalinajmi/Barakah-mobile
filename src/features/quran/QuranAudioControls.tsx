import React, { useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuranColors as useColors } from './useQuranColors';

const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export function QuranAudioControls({ playing, currentTime, duration, enabled, onToggle, onSeek, buffering=false, error }: {
  buffering?:boolean; error?:string|null; playing: boolean; currentTime: number; duration: number; enabled: boolean;
  onToggle: () => void; onSeek: (seconds: number) => void;
}) {
  const c = useColors();
  const seekWidth = useRef(1);
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.dark ? '#263329' : '#F1F3ED', borderRadius: 20, paddingHorizontal: 12, minHeight: 48, marginBottom: 12 }}>
    <Pressable disabled={!enabled} accessibilityRole="button" accessibilityLabel={playing ? 'Pause recitation' : 'Resume recitation'} onPress={onToggle} hitSlop={10}><Text style={{ color: c.accent, fontSize: 14, opacity: enabled ? 1 : 0.4 }}>{playing ? 'Ⅱ' : '▶'}</Text></Pressable>
    <Text style={{ color: c.muted, fontFamily: 'QuranBody', fontSize: 9 }}>{error?'Audio unavailable':buffering?'Loading…':`${time(currentTime)} / ${time(duration)}`}</Text>
    <Pressable disabled={!enabled || duration <= 0} accessibilityRole="adjustable" accessibilityLabel="Recitation position" accessibilityValue={{ min: 0, max: Math.ceil(duration), now: Math.floor(currentTime) }} accessibilityActions={[{ name: 'increment', label: 'Forward ten seconds' }, { name: 'decrement', label: 'Back ten seconds' }]} onAccessibilityAction={({ nativeEvent }) => onSeek(Math.max(0, Math.min(duration, currentTime + (nativeEvent.actionName === 'increment' ? 10 : -10))))} onLayout={(event) => { seekWidth.current = event.nativeEvent.layout.width; }} onPress={(event) => onSeek(Math.min(duration, Math.max(0, event.nativeEvent.locationX / seekWidth.current * duration)))} style={{ flex: 1, height: 28, justifyContent: 'center' }}>
      <View style={{ height: 3, borderRadius: 3, backgroundColor: c.dark ? '#485747' : '#D9DFD4' }}><View style={{ height: 3, borderRadius: 3, width: `${duration > 0 ? Math.min(100, currentTime / duration * 100) : 0}%`, backgroundColor: c.accent }} /></View>
    </Pressable>
  </View>;
}
