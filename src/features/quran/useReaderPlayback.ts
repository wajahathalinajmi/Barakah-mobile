import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { loadAyahRecitation, quranReciters, type QuranReciter } from '@/services/quranResources';

export type AudioAyah = { surahId: number; ayah: number };
export const audioAyahKey = (target: AudioAyah) => `${target.surahId}:${target.ayah}`;
const speeds = [0.75, 1, 1.25, 1.5] as const;
export type RecitationSpeed = typeof speeds[number];

export function useReaderPlayback(current: AudioAyah | undefined, onAdvance: (from: AudioAyah) => AudioAyah | undefined) {
  const player = useAudioPlayer(null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const [reciter, setReciter] = useState<QuranReciter>('ar.alafasy');
  const [speed, setSpeed] = useState<RecitationSpeed>(1);
  const playbackSpeed = useRef<RecitationSpeed>(1);
  const [continuous, setContinuous] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState(0);
  const [target, setTarget] = useState<AudioAyah>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const cache = useRef(new Map<string, string>());
  const request = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = useRef<{ reciter: QuranReciter; key: string } | null>(null);
  const canceled = useRef(false);
  const currentSurah = current?.surahId;
  const currentNumber = current?.ayah;

  const stop = useCallback(() => {
    request.current?.abort();
    request.current = null;
    active.current = null;
    canceled.current = true;
    player.pause();
    setPending(false);
    setTarget(undefined);
    setError('');
  }, [player]);

  useFocusEffect(useCallback(() => () => {
    stop();
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setSleepMinutes(0);
  }, [stop]));
  useEffect(() => {
    const listener = AppState.addEventListener('change', next => {
      if (next !== 'active') stop();
    });
    return () => { listener.remove(); request.current?.abort(); if (timer.current) clearTimeout(timer.current); };
  }, [stop]);

  async function source(item: AudioAyah, reader: QuranReciter, signal: AbortSignal) {
    const key = `${reader}:${audioAyahKey(item)}`;
    const saved = cache.current.get(key);
    if (saved) return saved;
    const uri = await loadAyahRecitation(item.surahId, item.ayah, reader, signal);
    if (!signal.aborted) {
      cache.current.set(key, uri);
      if (cache.current.size > 48) cache.current.delete(cache.current.keys().next().value!);
    }
    return uri;
  }

  useEffect(() => {
    if (currentSurah === undefined || currentNumber === undefined) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      void source({ surahId: currentSurah, ayah: currentNumber }, reciter, controller.signal).catch(() => {});
    }, 180);
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [currentSurah, currentNumber, reciter]);

  async function play(item: AudioAyah, reader = reciter) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    canceled.current = false;
    player.pause();
    setTarget(item);
    setPending(true);
    setError('');
    try {
      const uri = await source(item, reader, controller.signal);
      if (controller.signal.aborted) return;
      player.replace(uri);
      player.setPlaybackRate(playbackSpeed.current);
      active.current = { key: audioAyahKey(item), reciter: reader };
      player.play();
    } catch {
      if (!controller.signal.aborted) {
        setError('Recitation could not load. Tap play to retry.');
        active.current = null;
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(false);
      }
    }
  }

  function toggle(item = current) {
    if (!item) return;
    const key = audioAyahKey(item);
    if (pending && target && audioAyahKey(target) === key) {
      stop();
      return;
    }
    if (active.current?.key === key && active.current.reciter === reciter && !status.error) {
      if (status.playing) player.pause();
      else player.play();
      return;
    }
    void play(item);
  }

  useEffect(() => {
    if (!status.didJustFinish || !target || !active.current || canceled.current || pending) return;
    active.current = null;
    const next = continuous ? onAdvance(target) : undefined;
    if (next) void play(next);
    else setTarget(undefined);
  }, [status.didJustFinish]);

  useEffect(() => {
    if (status.error && active.current && !pending) {
      setError('Playback stopped. Tap play to retry.');
      active.current = null;
    }
  }, [status.error, pending]);

  return {
    reciter, reciterName: quranReciters.find(item => item.id === reciter)!.name, speed, speeds,
    continuous, setContinuous, sleepMinutes, target, pending, status, error, stop, toggle,
    setReciter(next: QuranReciter) {
      const playing = status.playing || pending;
      stop();
      setReciter(next);
      if (playing && target) void play(target, next);
    },
    setSpeed(next: RecitationSpeed) {
      playbackSpeed.current = next;
      setSpeed(next);
      player.setPlaybackRate(next);
    },
    setSleep(minutes: number) {
      if (timer.current) clearTimeout(timer.current);
      timer.current = minutes > 0 ? setTimeout(() => {
        stop();
        setSleepMinutes(0);
        timer.current = null;
      }, minutes * 60_000) : null;
      setSleepMinutes(minutes);
    },
    seek(seconds: number) { void player.seekTo(seconds); },
  };
}
