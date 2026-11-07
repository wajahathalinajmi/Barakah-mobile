import {useReducedMotion} from '@/components/ScrollTools';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Habit } from '@/types/tracker';
import { HabitButton, HabitText, habitCategories, habitIcons, useHabitColors } from './HabitUI';

type Props = { visible: boolean; existing: Habit | null; onClose: () => void;
  onSave: (name: string, category: string, goal: string, icon: string) => string | null };
export function HabitEditor({ visible, existing, onClose, onSave }: Props) {
  const reduceMotion=useReducedMotion(); const c = useHabitColors(); const { width, height } = useWindowDimensions();
  const [name, setName] = useState(''); const [category, setCategory] = useState(habitCategories[0]);
  const [goal, setGoal] = useState(''); const [icon, setIcon] = useState(habitIcons[0]); const [error, setError] = useState('');
  const [menu, setMenu] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [focused, setFocused] = useState<'name' | 'goal' | null>(null);
  const menuRequested = useRef(false);
  const modalRoot = useRef<React.ElementRef<typeof View>>(null);
  const categoryAnchor = useRef<React.ElementRef<typeof View>>(null); const nameInput = useRef<React.ElementRef<typeof TextInput>>(null);
  useEffect(() => { if (visible) { setName(existing?.name ?? ''); setCategory(existing?.category ?? habitCategories[0]);
    setGoal(existing?.goal ?? ''); setIcon(existing?.icon ?? habitIcons[0]); setError(''); setMenu(null); } }, [existing, visible]);
  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidHide', () => {
      if (menuRequested.current) { menuRequested.current = false; requestAnimationFrame(measureCategories); }
    });
    return () => subscription.remove();
  }, [width, height]);
  function finishClose(){menuRequested.current=false;Keyboard.dismiss();setMenu(null);onClose();}
  function close(){const dirty=name!==(existing?.name??'')||goal!==(existing?.goal??'')||category!==(existing?.category??habitCategories[0])||icon!==(existing?.icon??habitIcons[0]);if(!dirty)return finishClose();Alert.alert('Discard these changes?','Your saved intention will stay unchanged.',[{text:'Keep editing',style:'cancel'},{text:'Discard changes',style:'destructive',onPress:finishClose}]);}
  function save() {
    const issue = onSave(name, category, goal, icon);
    if (issue) setError(issue); else { Keyboard.dismiss(); setMenu(null); }
  }
  function openCategories() {
    if (Keyboard.isVisible()) { menuRequested.current = true; Keyboard.dismiss(); }
    else measureCategories();
  }
  function measureCategories() {
    modalRoot.current?.measureInWindow((rootX, rootY) => {
      categoryAnchor.current?.measureInWindow((x, y, w, h) => {
        const menuHeight = Math.min(7 * 44 + 10, height * .55);
        setMenu({ x: Math.max(14, Math.min(x - rootX, width - w - 14)), y: Math.max(32, Math.min(y - rootY + h + 5, height - menuHeight - 28)), width: w, height: menuHeight });
      });
    });
  }
  const fieldStyle = [s.field, { backgroundColor: c.field, color: c.text, borderColor: c.fieldLine }];
  const labelStyle = [s.label, { color: c.dark ? '#DCE6DA' : '#58655A' }];
  return <Modal visible={visible} transparent animationType={reduceMotion?'none':'fade'} statusBarTranslucent navigationBarTranslucent
    onShow={() => nameInput.current?.focus()} onRequestClose={() => menu ? setMenu(null) : close()}>
    <View ref={modalRoot} collapsable={false} style={s.fill}>
    <KeyboardAvoidingView style={s.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <SafeAreaView style={s.fill} edges={['top', 'bottom']}>
        <View style={s.scrim}>
          <View accessibilityViewIsModal style={[s.editor, { width: Math.min(430, width - 34), backgroundColor: c.panel, borderColor: c.line }]}>
            <ScrollView style={s.scroll} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} onScrollBeginDrag={() => setMenu(null)}>
              <View style={s.dialogHeading}>
                <View style={{ flex: 1 }}><HabitText style={[s.eyebrow, { color: c.dark ? '#B9C7B9' : '#9DA297' }]}>MAKE IT YOURS</HabitText>
                  <HabitText accessibilityRole="header" heading style={[s.title, { color: c.dark ? '#DCE6DA' : c.text }]}>{existing ? 'Edit habit' : 'Create a habit'}</HabitText></View>
                <Pressable accessibilityRole="button" accessibilityLabel="Close habit editor" hitSlop={8} onPress={close} style={[s.close, { backgroundColor: c.secondary }]}><HabitText style={{ color: c.dark ? '#C2D1B7' : '#627064', fontSize: 21, lineHeight: 25 }}>×</HabitText></Pressable>
              </View>
              <HabitText nativeID="habit-name-label" style={labelStyle}>Habit name</HabitText>
              <TextInput ref={nameInput} accessibilityLabel="Habit name" accessibilityLabelledBy="habit-name-label" value={name} onChangeText={v => { setName(v); setError(''); }}
                placeholder="e.g. Read Qur’an" placeholderTextColor={c.dark ? '#849187' : '#B1B7AD'} maxLength={42} style={[fieldStyle, focused === 'name' && { borderColor: c.dark ? '#879D6E' : '#91A47F' }]} onFocus={() => setFocused('name')} onBlur={() => setFocused(null)} selectionColor={c.selectedInk} cursorColor={c.selectedInk} returnKeyType="next" />
              <HabitText style={labelStyle}>Category</HabitText>
              <View ref={categoryAnchor} collapsable={false}>
                <Pressable accessibilityRole="combobox" accessibilityLabel="Category" accessibilityValue={{ text: category }} accessibilityState={{ expanded: !!menu }}
                  onPress={openCategories} style={[s.field, { borderColor: c.fieldLine, backgroundColor: c.field, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
                  <HabitText>{category}</HabitText><HabitText style={{ color: c.muted }}>⌄</HabitText>
                </Pressable>
              </View>
              <HabitText nativeID="habit-goal-label" style={labelStyle}>Daily intention <HabitText style={{ fontSize: 9, color: c.muted, fontWeight: '400' }}> optional</HabitText></HabitText>
              <TextInput accessibilityLabel="Daily intention, optional" accessibilityLabelledBy="habit-goal-label" value={goal} onChangeText={setGoal} placeholder="e.g. 5 prayers · 10 minutes"
                placeholderTextColor={c.dark ? '#849187' : '#B1B7AD'} maxLength={48} style={[fieldStyle, focused === 'goal' && { borderColor: c.dark ? '#879D6E' : '#91A47F' }]} onFocus={() => setFocused('goal')} onBlur={() => setFocused(null)} selectionColor={c.selectedInk} cursorColor={c.selectedInk} returnKeyType="done" onSubmitEditing={save} />
              <HabitText style={labelStyle}>Choose an icon</HabitText>
              <View style={s.icons}>{habitIcons.map(item => <Pressable key={item} accessibilityRole="radio" accessibilityLabel={`Choose ${item}`} accessibilityState={{ selected: icon === item, checked: icon === item }}
                hitSlop={3} onPress={() => setIcon(item)} style={[s.icon, { borderColor: icon === item ? (c.dark ? '#879D6E' : '#789068') : c.line,
                  backgroundColor: icon === item ? c.selected : c.dark ? c.icon : c.panel }]}>
                <HabitText style={{ fontSize: 16, lineHeight: 21, color: icon === item ? c.selectedInk : c.dark ? '#C9D6C0' : '#24372F' }}>{item}</HabitText>
              </Pressable>)}</View>
              {!!error && <HabitText accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ color: c.dark ? '#F0AAA0' : '#9A5144', fontSize: 11, lineHeight: 17, marginTop: 12 }}>{error}</HabitText>}
            </ScrollView>
            <View style={s.footer}><HabitButton label="Cancel" secondary onPress={close} /><HabitButton label={existing ? 'Save changes  ↗' : 'Save habit  ↗'} onPress={save} /></View>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
    {menu && <View style={StyleSheet.absoluteFill}>
      <Pressable accessibilityLabel="Close category options" onPress={() => setMenu(null)} style={StyleSheet.absoluteFill} />
      <View style={[s.menu, { left: menu.x, top: menu.y, width: menu.width, maxHeight: menu.height, backgroundColor: c.panel, borderColor: c.line }]}>
        <ScrollView keyboardShouldPersistTaps="handled">{habitCategories.map(item => <Pressable accessibilityRole="menuitem" accessibilityState={{ selected: item === category }} key={item}
          onPress={() => { setCategory(item); setMenu(null); }} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center', borderRadius: 6, backgroundColor: item === category ? c.selected : 'transparent' }}>
          <HabitText>{item === category ? '✓  ' : ''}{item}</HabitText></Pressable>)}</ScrollView>
      </View>
    </View>}
    </View>
  </Modal>;
}

export function HabitRemoval({ habit, onClose, onRemove }: { habit: Habit | null; onClose: () => void; onRemove: () => void }) {
  const c = useHabitColors(); const { width } = useWindowDimensions();
  return <Modal visible={!!habit} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
    <SafeAreaView style={[s.fill, s.scrim]}><View accessibilityViewIsModal style={[s.editor, { width: Math.min(430, width - 28), backgroundColor: c.panel, borderColor: c.line, padding: 24 }]}>
      <HabitText accessibilityRole="header" heading style={s.title}>Remove this habit?</HabitText>
      <HabitText style={{ lineHeight: 19, color: c.muted, marginTop: 12 }}>Remove “{habit?.name}” and its check-in history? This cannot be undone.</HabitText>
      <View style={{ marginTop: 24, flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}><HabitButton label="Keep habit" secondary onPress={onClose} /><HabitButton label="Remove" destructive onPress={onRemove} /></View>
    </View></SafeAreaView>
  </Modal>;
}
const s = StyleSheet.create({
  fill: { flex: 1 }, scrim: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, backgroundColor: '#14231A70' },
  editor: { maxHeight: '100%', borderRadius: 13, borderWidth: 1, overflow: 'hidden' }, scroll: { flexShrink: 1, minHeight: 0 }, body: { paddingTop: 24, paddingHorizontal: 24 },
  dialogHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 7 },
  eyebrow: { fontSize: 9, lineHeight: 12, fontWeight: '700', letterSpacing: 1.45, marginBottom: 9 },
  title: { fontSize: 20, lineHeight: 28, letterSpacing: -.5, fontWeight: '700' }, close: { width: 48, height: 48, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 10, lineHeight: 13, fontWeight: '700', marginTop: 14, marginBottom: 7 },
  field: { minHeight: 48, borderWidth: 1, borderRadius: 7, paddingHorizontal: 11, paddingVertical: 0, fontFamily: 'HabitBody', fontSize: 12, includeFontPadding: false },
  icons: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, icon: { width: 48, height: 48, borderRadius: 7, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { padding: 24, flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  menu: { position: 'absolute', borderWidth: 1, borderRadius: 9, padding: 5, elevation: 12 },
});
