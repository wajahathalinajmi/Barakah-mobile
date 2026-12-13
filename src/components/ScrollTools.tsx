import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Keyboard, Pressable, Text, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useScrollToTop } from 'expo-router';
import { sanctuaryStroke, useSanctuaryTheme } from '@/features/sanctuary/material';
import { useApp } from '@/state/AppProvider';

type ScrollTarget = { scrollTo?: (options: { y: number; animated: boolean }) => void; scrollToOffset?: (options: { offset: number; animated: boolean }) => void };

export function useReducedMotion(){const [reduceMotion,setReduceMotion]=useState(false);
  useEffect(() => { let active = true; void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) setReduceMotion(value); }); const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion); return () => { active = false; listener.remove(); }; }, []);
 return reduceMotion;}

export function usePageScroll<T extends ScrollTarget>(ref: React.RefObject<T | null>, resetKey?: string) {
  const [showTop, setShowTop] = useState(false); const reduceMotion=useReducedMotion();

  const top = useCallback(() => {
    Keyboard.dismiss();
    if (ref.current?.scrollToOffset) ref.current.scrollToOffset({ offset: 0, animated: !reduceMotion });
    else ref.current?.scrollTo?.({ y: 0, animated: !reduceMotion });
    setShowTop(false);
  }, [ref, reduceMotion]);
  const bridge = useRef({ scrollToTop: top }); bridge.current.scrollToTop = top;
  useScrollToTop(bridge);
  useEffect(() => { setShowTop(false); }, [resetKey]);
  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => setShowTop(event.nativeEvent.contentOffset.y > 480), []);
  return { top, showTop, onScroll };
}

export function BackToTop({ visible, onPress, archival = false }: { visible: boolean; onPress: () => void; archival?: boolean }) {
  const { state } = useApp(); const dark = state.appearance === 'dark';
  const theme = useSanctuaryTheme();
  if (!visible) return null;
  if (archival) return <Pressable accessibilityRole="button" accessibilityLabel="Back to top" onPress={onPress}
    style={({ pressed }) => ({
      position: 'absolute', right: 18, bottom: 16, minWidth: 48, minHeight: 48, paddingHorizontal: 12,
      borderTopWidth: sanctuaryStroke, borderColor: theme.hairline,
      backgroundColor: pressed ? theme.elevated : theme.background, justifyContent: 'center',
    })}><Text style={{ color: theme.action, fontFamily: 'AppBody', fontSize: 13 }}>↑ Top</Text></Pressable>;
  return <Pressable accessibilityRole="button" accessibilityLabel="Back to top" onPress={onPress} style={({ pressed }) => ({ position: 'absolute', right: 18, bottom: 16, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: dark ? '#465641' : '#D5DDCD', backgroundColor: dark ? '#263329' : '#F1F4EB', elevation: 4, opacity: pressed ? .8 : 1, justifyContent: 'center' })}><Text style={{ color: dark ? '#D7E4CC' : '#3D5A43', fontSize: 11, fontWeight: '600' }}>↑ Top</Text></Pressable>;
}
