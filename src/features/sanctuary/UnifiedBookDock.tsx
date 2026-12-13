import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { sanctuaryStroke, typography, useSanctuaryTheme } from './material';

type Control = {
  id: string;
  label: string;
  onPress: () => void;
  actionLabel?: string;
  selected?: boolean;
  buttonRef?: React.Ref<React.ComponentRef<typeof View>>;
};

export function UnifiedBookDock({ controls }: { controls: readonly [Control, Control, Control] }) {
  const theme = useSanctuaryTheme();
  const { bottom } = useSafeAreaInsets();
  return <View style={{
    minHeight: 72 + bottom, paddingTop: 8, paddingHorizontal: 16, paddingBottom: 8 + bottom,
    flexDirection: 'row', borderTopColor: theme.hairline, borderTopWidth: sanctuaryStroke,
  }}>
    {controls.map(control => <Pressable key={control.id} ref={control.buttonRef}
      accessibilityRole="button" accessibilityLabel={control.actionLabel ?? control.label}
      accessibilityState={control.selected === undefined ? undefined : { selected: control.selected }}
      onPress={control.onPress}
      style={({ pressed }) => ({
        flex: 1, minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center',
        paddingHorizontal: 4, backgroundColor: pressed ? theme.elevated : 'transparent',
      })}>
      <Text style={[typography.ui, {
        textAlign: 'center', color: theme.action, fontSize: 16, lineHeight: 24,
      }]}>{control.label}</Text>
    </Pressable>)}
  </View>;
}
