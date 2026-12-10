import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { sanctuaryStroke, typography, useSanctuaryTheme } from './material';
import { editorialEase } from './motion';
import { VectorIcon } from './VectorIcon';

export function InlineSearch({ value, onChangeText, placeholder, label = 'Search' }: {
  value: string; onChangeText: (text: string) => void; placeholder: string; label?: string;
}) {
  const theme = useSanctuaryTheme();
  const reduceMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const spread = useSharedValue(0);
  const icon = useSharedValue(0);
  const line = useAnimatedStyle(() => ({ transform: [{ scaleX: spread.value }] }));
  const light = useAnimatedStyle(() => ({ opacity: icon.value }));

  function focus(next: boolean) {
    setFocused(next);
    spread.value = withTiming(Number(next), { duration: reduceMotion ? 0 : 340, easing: editorialEase });
    icon.value = withTiming(Number(next), { duration: reduceMotion ? 0 : 240, easing: Easing.ease });
  }

  return <View style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 7 }}>
    <View pointerEvents="none">
      <VectorIcon name="search" size={16} color={theme.muted} />
      <Animated.View style={[{ position: 'absolute' }, light]}>
        <VectorIcon name="search" size={16} color={theme.gold} />
      </Animated.View>
    </View>
    <TextInput
      accessibilityLabel={label} placeholder={placeholder} placeholderTextColor={theme.muted}
      value={value} onChangeText={onChangeText} onFocus={() => focus(true)} onBlur={() => focus(false)}
      autoCapitalize="none" autoCorrect={false} returnKeyType="search" selectionColor={theme.gold}
      underlineColorAndroid="transparent"
      style={[typography.ui, { color: theme.ink, flex: 1, minWidth: 0, padding: 0, fontSize: 13.5, lineHeight: 19 }]}
    />
    {!!value && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={9} onPress={() => onChangeText('')}>
      <Text style={[typography.ui, { color: focused ? theme.gold : theme.muted, fontSize: 16, lineHeight: 19 }]}>×</Text>
    </Pressable>}
    <View pointerEvents="none" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: sanctuaryStroke, backgroundColor: theme.hairline }} />
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, backgroundColor: theme.gold }, line]} />
  </View>;
}
