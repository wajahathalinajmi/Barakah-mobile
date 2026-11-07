import {useReducedMotion} from '@/components/ScrollTools';
import React, { useRef, useState } from 'react';
import { FlatList, Modal, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useQuranColors as useColors } from './useQuranColors';

export function QuranSelect({ label, value, options, onChange, compact = false }: {
  label: string; value: string; options: { value: string; label: string }[];
  onChange: (value: string) => void; compact?: boolean;
}) {
  const reduceMotion=useReducedMotion(); const c = useColors();
  const anchor = useRef<React.ElementRef<typeof View>>(null);
  const [position, setPosition] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const { width, height } = useWindowDimensions();
  const selected = options.find((option) => option.value === value);
  function open() {
    anchor.current?.measureInWindow((x, y, measuredWidth, measuredHeight) => {
      const menuHeight = Math.min(options.length * 44 + 10, height * 0.5);
      setPosition({ x: Math.max(12, Math.min(x, width - measuredWidth - 12)), y: Math.max(12, Math.min(y + measuredHeight + 5, height - menuHeight - 28)), width: measuredWidth, height: menuHeight });
    });
  }
  return <>
    <View ref={anchor} collapsable={false}>
      <Pressable accessibilityRole="combobox" accessibilityLabel={label} accessibilityValue={{ text: selected?.label ?? value }} accessibilityState={{ expanded: !!position }} onPress={open} style={{ minHeight: compact ? 34 : 40, paddingHorizontal: 10, borderWidth: 1, borderRadius: 7, borderColor: c.dark ? '#354338' : '#E5E8E1', backgroundColor: c.dark ? '#202B23' : '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Text style={{ color: c.text, fontFamily: 'QuranBody', fontSize: 11, flexShrink: 1 }}>{selected?.label ?? value}</Text><Text style={{ color: c.muted, fontSize: 12 }}>⌄</Text>
      </Pressable>
    </View>
    <Modal transparent visible={!!position} animationType={reduceMotion?'none':'fade'} onRequestClose={() => setPosition(null)} statusBarTranslucent>
      <Pressable accessibilityLabel={`Close ${label} options`} onPress={() => setPosition(null)} style={{ flex: 1 }}>
        {position && <View style={{ position: 'absolute', left: position.x, top: position.y, width: position.width, maxHeight: position.height, padding: 5, borderRadius: 9, borderWidth: 1, borderColor: c.line, backgroundColor: c.panel, elevation: 12 }}>
          <FlatList<{ value: string; label: string }> data={options} keyExtractor={(item) => item.value} initialNumToRender={12} getItemLayout={(_, index) => ({ length: 44, offset: 44 * index, index })} initialScrollIndex={Math.max(0, options.findIndex((item) => item.value === value))} renderItem={({ item }: { item: { value: string; label: string } }) => <Pressable accessibilityRole="menuitem" accessibilityState={{ selected: item.value === value }} onPress={() => { onChange(item.value); setPosition(null); }} style={{ minHeight: 44, paddingHorizontal: 10, borderRadius: 6, backgroundColor: item.value === value ? (c.dark ? '#354538' : '#F0F3E9') : 'transparent', justifyContent: 'center' }}><Text style={{ color: c.text, fontFamily: 'QuranBody', fontSize: 12 }}>{item.value === value ? '✓  ' : ''}{item.label}</Text></Pressable>} />
        </View>}
      </Pressable>
    </Modal>
  </>;
}
