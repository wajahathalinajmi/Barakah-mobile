import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { sanctuaryStroke, typography, useSanctuaryTheme } from './material';
import { VectorIcon, type SanctuaryIcon } from './VectorIcon';

type Control = {
  label: string; onPress: () => void; disabled?: boolean;
} & ({ icon: SanctuaryIcon; text?: never } | { text: string; icon?: never });

export function UnifiedBookDock({ controls }: { controls: readonly [Control, Control, Control] }) {
  const theme = useSanctuaryTheme();
  const { bottom } = useSafeAreaInsets();
  return <View style={{ paddingTop: 10, paddingHorizontal: 36, paddingBottom: Math.max(26, bottom),
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
    {controls.map(control => <Pressable
      key={control.label} accessibilityRole="button" accessibilityLabel={control.label}
      disabled={control.disabled} accessibilityState={{ disabled: !!control.disabled }}
      onPress={control.onPress}
      style={({ pressed }) => ({
        minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center',
        opacity: control.disabled ? 0.4 : pressed ? 0.72 : 1,
      })}
    >
      {control.icon
        ? <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center',
          justifyContent: 'center', borderColor: theme.hairline, borderWidth: sanctuaryStroke }}>
          <VectorIcon name={control.icon} size={17} color={theme.ink} />
        </View>
        : <Text style={[typography.ui, {
          color: theme.gold, fontSize: 12.5, fontWeight: '500', letterSpacing: 0.5,
        }]}>{control.text}</Text>}
    </Pressable>)}
  </View>;
}
