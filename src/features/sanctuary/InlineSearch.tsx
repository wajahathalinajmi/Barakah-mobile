import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { sanctuaryStroke, typography, useSanctuaryTheme } from './material';
import { editorialEase } from './motion';
import { VectorIcon } from './VectorIcon';

export function InlineSearch({ value, onChangeText, placeholder, label = 'Search', onFocusChange, onSubmit, muted = false }: {
  value: string; onChangeText: (text: string) => void; placeholder: string; label?: string;
  onFocusChange?: (focused: boolean) => void; onSubmit?: () => void; muted?: boolean;
}) {
  const theme = useSanctuaryTheme();
  const idleColor = muted ? theme.inkMuted : theme.secondary;
  const reduceMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const spread = useSharedValue(0);
  const icon = useSharedValue(0);
  const line = useAnimatedStyle(() => ({ transform: [{ scaleX: spread.value }] }));
  const light = useAnimatedStyle(() => ({ opacity: icon.value }));

  useEffect(() => {
    spread.value = withTiming(Number(focused), { duration: reduceMotion ? 0 : 220, easing: editorialEase });
    icon.value = withTiming(Number(focused), { duration: reduceMotion ? 0 : 160, easing: Easing.ease });
  }, [focused, icon, reduceMotion, spread]);

  return <View style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 48 }}>
    <View pointerEvents="none">
      <VectorIcon name="search" size={16} color={idleColor} />
      <Animated.View style={[{ position: 'absolute' }, light]}>
        <VectorIcon name="search" size={16} color={theme.action} />
      </Animated.View>
    </View>
    <TextInput
      ref={input} accessibilityLabel={label} placeholder={placeholder} placeholderTextColor={idleColor}
      value={value} onChangeText={onChangeText} onFocus={() => { setFocused(true); onFocusChange?.(true); }}
      onBlur={() => { setFocused(false); onFocusChange?.(false); }}
      onSubmitEditing={onSubmit}
      autoCapitalize="none" autoCorrect={false} returnKeyType="search" selectionColor={theme.action}
      underlineColorAndroid="transparent"
      style={[typography.ui, { color: theme.ink, flex: 1, minWidth: 0, paddingVertical: 8, minHeight: 48, fontSize: 16, lineHeight: 24 }]}
    />
    {!!value && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
      onPress={() => {
        onChangeText('');
        input.current?.focus();
      }}>
      <Text style={[typography.ui, { color: focused ? theme.action : theme.secondary, fontSize: 16, lineHeight: 19 }]}>×</Text>
    </Pressable>}
    <View pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: sanctuaryStroke, backgroundColor: theme.hairline }} />
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, backgroundColor: theme.action }, line]} />
  </View>;
}
