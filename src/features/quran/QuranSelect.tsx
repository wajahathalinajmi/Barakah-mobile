import {useReducedMotion} from '@/components/ScrollTools';
import React, { useRef, useState } from 'react';
import { FlatList, Modal, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { sanctuaryStroke, typography } from '@/features/sanctuary/material';
import { useQuranColors as useColors } from './useQuranColors';

export function QuranSelect({ label, value, options, onChange, compact = false }: {
  label: string; value: string; options: { value: string; label: string }[];
  onChange: (value: string) => void; compact?: boolean;
}) {
  const reduceMotion=useReducedMotion(); const c = useColors();
  const anchor = useRef<React.ElementRef<typeof View>>(null);
  const [position, setPosition] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const { width, height, fontScale } = useWindowDimensions();
  const rowHeight = Math.max(48, Math.ceil(20 * fontScale + 12));
  const selected = options.find((option) => option.value === value);
  function open() {
    anchor.current?.measureInWindow((x, y, measuredWidth, measuredHeight) => {
      const menuWidth = Math.min(width - 24, Math.max(160, measuredWidth));
      const menuHeight = Math.min(options.length * rowHeight + 10, height * 0.5);
      setPosition({ x: Math.max(12, Math.min(x, width - menuWidth - 12)), y: Math.max(12, Math.min(y + measuredHeight + 5, height - menuHeight - 28)), width: menuWidth, height: menuHeight });
    });
  }
  return <>
    <View ref={anchor} collapsable={false}>
      <Pressable accessibilityRole="combobox" accessibilityLabel={label} accessibilityValue={{ text: selected?.label ?? value }} accessibilityState={{ expanded: !!position }} onPress={open} style={{ minHeight: 48, minWidth: 48, paddingHorizontal: compact ? 4 : 10, borderBottomWidth: sanctuaryStroke, borderColor: c.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Text style={{ color: c.text, fontFamily: typography.ui.fontFamily, fontSize: 11, flexShrink: 1 }}>{selected?.label ?? value}</Text><Text style={{ color: c.muted, fontSize: 12 }}>⌄</Text>
      </Pressable>
    </View>
    <Modal transparent visible={!!position} animationType={reduceMotion?'none':'fade'} onRequestClose={() => setPosition(null)} statusBarTranslucent>
      <Pressable accessibilityLabel={`Close ${label} options`} onPress={() => setPosition(null)} style={{ flex: 1 }}>
        {position && <View style={{ position: 'absolute', left: position.x, top: position.y, width: position.width, maxHeight: position.height, paddingVertical: 5, borderTopWidth: sanctuaryStroke, borderBottomWidth: sanctuaryStroke, borderColor: c.line, backgroundColor: c.panel }}>
          <FlatList<{ value: string; label: string }> data={options} keyExtractor={(item) => item.value} initialNumToRender={12} getItemLayout={compact ? (_, index) => ({ length: rowHeight, offset: rowHeight * index, index }) : undefined} initialScrollIndex={compact ? Math.max(0, options.findIndex(item => item.value === value)) : undefined} renderItem={({ item }: { item: { value: string; label: string } }) => <Pressable accessibilityRole="menuitem" accessibilityState={{ selected: item.value === value }} onPress={() => { onChange(item.value); setPosition(null); }} style={{ height: compact ? rowHeight : undefined, minHeight: rowHeight, minWidth: 48, paddingHorizontal: 10, borderBottomWidth: sanctuaryStroke, borderColor: c.line, justifyContent: 'center' }}><Text style={{ color: item.value === value ? c.accent : c.text, fontFamily: typography.ui.fontFamily, fontSize: 13 }}>{item.value === value ? '✓  ' : ''}{item.label}</Text></Pressable>} />
        </View>}
      </Pressable>
    </Modal>
  </>;
}
