import React from 'react';
import { Text, View } from 'react-native';
import { typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { quranReciters, type QuranReciter } from '@/services/quranResources';
import { QuranAudioControls } from './QuranAudioControls';
import { QuranSelect } from './QuranSelect';
import { StudyAction } from './IlluminatedStudyReader';
import type { useReaderPlayback } from './useReaderPlayback';

export function ListeningSanctuary({ playback, surah, ayah, onToggle, onPrevious, onNext }: {
  playback: ReturnType<typeof useReaderPlayback>;
  surah: string; ayah?: number; onToggle: () => void; onPrevious?: () => void; onNext?: () => void;
}) {
  const theme = useSanctuaryTheme();
  const { status } = playback;
  return <>
    <View style={{ alignItems: 'center', paddingVertical: 32, gap: 8 }}>
      <Text accessibilityRole="header" style={[typography.editorial, { color: theme.ink, fontSize: 34, textAlign: 'center' }]}>{surah}</Text>
      <Text style={[typography.ui, { color: theme.secondary, textAlign: 'center' }]}>
        {ayah ? `Ayah ${ayah} · ` : ''}{playback.reciterName}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
        {!!onPrevious && <StudyAction label="Previous ayah" onPress={onPrevious} />}
        <StudyAction label={status.playing || playback.pending ? 'Pause recitation' : 'Play recitation'} onPress={onToggle} />
        {!!onNext && <StudyAction label="Next ayah" onPress={onNext} />}
      </View>
    </View>
    {!!playback.error && <Text accessibilityLiveRegion="polite" style={[typography.ui, { color: theme.error }]}>{playback.error}</Text>}
    <QuranAudioControls bare playing={status.playing} currentTime={status.currentTime || 0}
      duration={status.duration || 0} buffering={status.isBuffering || playback.pending}
      error={status.error} enabled={!!playback.target && !!status.duration}
      onToggle={onToggle} onSeek={playback.seek} />
    <QuranSelect label="Reciter" value={playback.reciter}
      options={quranReciters.map(item => ({ value: item.id, label: item.name }))}
      onChange={value => playback.setReciter(value as QuranReciter)} />
    <Text accessibilityRole="header" style={[typography.ui, { color: theme.secondary }]}>Playback speed</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {playback.speeds.map(speed => <StudyAction key={speed} label={`${speed}×`}
        selected={playback.speed === speed} onPress={() => playback.setSpeed(speed)} />)}
    </View>
    <QuranSelect label="Sleep timer" value={String(playback.sleepMinutes)}
      options={[0, 5, 15, 30, 60].map(minutes => ({ value: String(minutes), label: minutes ? `${minutes} minutes` : 'Sleep timer off' }))}
      onChange={minutes => playback.setSleep(Number(minutes))} />
    <StudyAction label={playback.continuous ? 'Continuous playback on' : 'Continuous playback off'}
      selected={playback.continuous} onPress={() => playback.setContinuous(!playback.continuous)} />
  </>;
}
