import React, { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { WebText, useWebsiteColors } from '@/components/WebsiteUI';

export function ProfileHeading({ title, subtitle }: { title: string; subtitle: string }) {
  const c = useWebsiteColors();
  return <View style={{ marginBottom: 16 }}><WebText heading accessibilityRole="header" style={{ fontSize: 12, lineHeight: 16.8, fontWeight: '700' }}>{title}</WebText><WebText style={{ color: c.muted, fontSize: 10, lineHeight: 12.8, marginTop: 4 }}>{subtitle}</WebText></View>;
}
export function ProfileLabel({ children, first = false }: { children: string; first?: boolean }) {
  const c = useWebsiteColors(); return <WebText style={{ fontSize: 10, lineHeight: 12.8, fontWeight: '700', marginTop: first ? 0 : 12, marginBottom: 7, color: c.dark ? '#B9C7B9' : '#58655A' }}>{children}</WebText>;
}
export function ProfileSelect({ label, value, options, onChange, compact = false }: { compact?: boolean; label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  const c = useWebsiteColors(); const { width, height } = useWindowDimensions();
  const anchor = useRef<React.ElementRef<typeof View>>(null); const root = useRef<React.ElementRef<typeof View>>(null);
  const [position, setPosition] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [origin, setOrigin] = useState(0);
  function open() { anchor.current?.measureInWindow((x, y, w, h) => setPosition({ x, y, width: w, height: h })); }
  const menuHeight = Math.min(260, options.length * 44 + 8);
  const top = position ? Math.max(8, Math.min(position.y - origin + position.height + 4, height - menuHeight - 35)) : 0;
  return <><View ref={anchor} collapsable={false}><Pressable accessibilityRole="combobox" accessibilityLabel={label} accessibilityValue={{ text: options.find(option => option.value === value)?.label ?? '' }} accessibilityState={{ expanded: !!position }} onPress={open} style={{ minHeight: compact ? 28 : 40, borderWidth: 1, borderColor: c.fieldLine, borderRadius: 7, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.field }}><WebText numberOfLines={1} style={{ flex: 1, fontSize: compact ? 10 : 12 }}>{options.find(option => option.value === value)?.label}</WebText><WebText style={{ fontSize: 14, color: c.text }}>⌄</WebText></Pressable></View>
    <Modal visible={!!position} transparent animationType="none" onRequestClose={() => setPosition(null)} onShow={() => root.current?.measureInWindow((_x, y) => setOrigin(y))}><View ref={root} collapsable={false} style={{ flex: 1 }}><Pressable accessibilityLabel={`Close ${label} choices`} style={{ position: 'absolute', inset: 0 }} onPress={() => setPosition(null)} />
      <View style={{ position: 'absolute', top, left: Math.max(8, Math.min(position?.x ?? 0, width - (position?.width ?? 0) - 8)), width: position?.width, maxHeight: menuHeight, borderWidth: 1, borderColor: c.fieldLine, borderRadius: 7, backgroundColor: c.panel, elevation: 12, paddingVertical: 4 }}><ScrollView keyboardShouldPersistTaps="handled">{options.map(option => <Pressable key={option.value} accessibilityRole="radio" accessibilityLabel={option.label} accessibilityState={{ selected: option.value === value, checked: option.value === value }} onPress={() => { setPosition(null); onChange(option.value); }} style={{ minHeight: 44, paddingHorizontal: 12, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: option.value === value ? c.secondary : c.panel }}><WebText style={{ flex: 1 }}>{option.label}</WebText>{option.value === value && <WebText style={{ color: c.secondaryInk }}>✓</WebText>}</Pressable>)}</ScrollView></View>
    </View></Modal></>;
}
export function ProfileNote({ symbol, children }: { symbol: string; children: React.ReactNode }) {
  const c = useWebsiteColors(); return <View style={{ flexDirection: 'row', gap: 11, padding: 13, borderRadius: 8, backgroundColor: c.dark ? '#263329' : '#F2F4EB' }}><WebText style={{ fontSize: 15, lineHeight: 19, color: '#8F9A68' }}>{symbol}</WebText><WebText style={{ flex: 1, fontSize: 10, lineHeight: 16, color: c.dark ? '#C7D4C5' : '#707C6E' }}>{children}</WebText></View>;
}
