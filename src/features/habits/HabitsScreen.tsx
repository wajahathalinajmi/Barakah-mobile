import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import { SyncNotice } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import type { Habit } from '@/types/tracker';
import { HabitButton, HabitText, useHabitColors } from './HabitUI';
import { HabitEditor, HabitRemoval } from './HabitEditor';

export default function HabitsScreen() {
  const router = useRouter();
  const c = useHabitColors(); const { state, updateState } = useApp();
  const [fontsLoaded, fontError] = useFonts({ HabitBody: require('../../../assets/fonts/DMSans.ttf'), HabitHeading: require('../../../assets/fonts/Manrope.ttf') });
  const [editorOpen, setEditorOpen] = useState(false); const [editing, setEditing] = useState<Habit | null>(null); const [removing, setRemoving] = useState<Habit | null>(null);
  function openEditor(habit: Habit | null) { setEditing(habit); setEditorOpen(true); }
  function save(name: string, category: string, goal: string, icon: string) {
    const trimmed = name.trim();
    if (!trimmed) return 'Enter a name for this habit.';
    if (state.habits.some(h => h.id !== editing?.id && h.name.trim().toLocaleLowerCase() === trimmed.toLocaleLowerCase())) return 'This habit is already added. Choose a different name.';
    if (editing && !state.habits.some(h => h.id === editing.id)) return 'This habit is no longer available. Close the editor and try again.';
    updateState(draft => {
      if (editing) { const index = draft.habits.findIndex(h => h.id === editing.id); if (index >= 0) draft.habits[index] = { ...draft.habits[index], name: trimmed, category, goal: goal.trim(), icon }; }
      else draft.habits.push({ id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: trimmed, category, goal: goal.trim(), icon });
    });
    setEditorOpen(false); return null;
  }
  function remove() { if (!removing) return; const id = removing.id; updateState(draft => { draft.habits = draft.habits.filter(h => h.id !== id); for (const date of Object.keys(draft.logs)) delete draft.logs[date][id]; }); setRemoving(null); }
  if (!fontsLoaded && !fontError) return <SafeAreaView style={[s.fill, { backgroundColor: c.background, justifyContent: 'center' }]}><ActivityIndicator color={c.accent} /></SafeAreaView>;
  return <SafeAreaView edges={['top']} style={[s.fill, { backgroundColor: c.background }]}>
    <SyncNotice/><ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={[s.topbar, { borderColor: c.line }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Home" hitSlop={8} onPress={() => router.navigate('/(tabs)')} style={{ minHeight: 32, justifyContent: 'center' }}>
          <HabitText style={{ fontSize: 9, lineHeight: 13, letterSpacing: 1.2, fontWeight: '700', color: c.muted }}>YOUR SPACE  /  <HabitText style={{ fontSize: 9, lineHeight: 13, fontWeight: '700', color: c.dark ? '#C2D1B7' : '#536255' }}>HABITS</HabitText></HabitText>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><HabitText style={{ fontSize: 10, color: c.dark ? '#A5B1A6' : '#7E877E' }}>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</HabitText>
          <Pressable accessibilityRole="button" accessibilityLabel="Go to Home" onPress={() => router.navigate('/(tabs)')} hitSlop={8} style={[s.home, { backgroundColor: c.dark ? '#202B23' : c.panel, borderColor: c.line }]}><HabitText style={{ color: c.iconInk, fontSize: 15 }}>⌂</HabitText></Pressable></View>
      </View>
      <View style={s.page}>
        <View style={s.headingRow}>
          <View style={{ flex: 1, minWidth: 0 }}><HabitText style={[s.eyebrow, { color: c.dark ? '#9BA995' : '#9DA297' }]}>SHAPE A PRACTICE THAT FITS YOU</HabitText>
            <HabitText accessibilityRole="header" heading style={s.title}>Your intentions<HabitText heading style={[s.title, { color: '#9EAA74' }]}>.</HabitText></HabitText>
            <HabitText style={{ color: c.muted, marginTop: 7, fontSize: 12, lineHeight: 16 }}>Add, edit, or let go of habits as your journey evolves.</HabitText></View>
          <HabitButton label="＋ Add habit" onPress={() => openEditor(null)} />
        </View>
        <View style={{ marginBottom: 11 }}><HabitText heading style={{ fontSize: 14, lineHeight: 19.2, fontWeight: '700' }}>{state.habits.length} {state.habits.length === 1 ? 'intention' : 'intentions'}</HabitText>
          <HabitText style={{ color: c.dark ? c.muted : '#959C92', fontSize: 10, lineHeight: 13, marginTop: 4 }}>Your practices are personal and can change over time.</HabitText></View>
        <View style={{ gap: 9 }}>{state.habits.length ? state.habits.map(habit => <View key={habit.id} style={[s.card, { backgroundColor: c.panel, borderColor: c.line }]}>
          <View style={[s.symbol, { backgroundColor: c.icon }]}><HabitText style={{ fontSize: 18, lineHeight: 25, color: c.iconInk }}>{habit.icon || '✧'}</HabitText></View>
          <View style={{ flex: 1, minWidth: 0 }}><HabitText style={{ fontSize: 11, lineHeight: 14.4, fontWeight: '600', color: c.name }}>{habit.name}</HabitText>
            <HabitText style={{ fontSize: 9, lineHeight: 11.2, marginTop: 4, color: c.metadata }}>{habit.category}{habit.goal ? ` · ${habit.goal}` : ''}</HabitText></View>
          <View style={{ flexDirection: 'row', gap: 6 }}><Pressable accessibilityRole="button" accessibilityLabel={`Edit ${habit.name}`} hitSlop={{ top: 9, bottom: 9, left: 3, right: 3 }} onPress={() => openEditor(habit)} style={[s.smallAction, { backgroundColor: c.dark ? '#202B23' : c.panel, borderColor: c.dark ? '#354338' : c.line }]}><HabitText style={{ fontSize: 13, color: c.dark ? c.text : '#788278' }}>✎</HabitText></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${habit.name}`} hitSlop={{ top: 9, bottom: 9, left: 3, right: 3 }} onPress={() => setRemoving(habit)} style={[s.smallAction, { backgroundColor: c.dark ? '#202B23' : c.panel, borderColor: c.dark ? '#354338' : c.line }]}><HabitText style={{ fontSize: 14, color: c.dark ? c.text : '#788278' }}>×</HabitText></Pressable></View>
        </View>) : <View style={[s.empty, { backgroundColor: c.panel, borderColor: c.dark ? c.line : '#DFE4DA' }]}><HabitText style={{ fontSize: 27, lineHeight: 34, color: '#95A376' }}>✧</HabitText>
          <HabitText heading style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', marginTop: 9 }}>Your journey starts here</HabitText><HabitText style={{ fontSize: 11, lineHeight: 17.6, color: c.muted, textAlign: 'center', marginTop: 4, marginBottom: 13 }}>Add a meaningful practice to begin building your personal tracker.</HabitText><HabitButton label="Add your first habit  ↗" onPress={() => openEditor(null)} /></View>}</View>
        <View style={[s.reminderPanel, { backgroundColor: c.panel, borderColor: c.line }]}><View style={[s.reminder, { backgroundColor: c.reminder }]}>
          <HabitText style={{ fontSize: 16, color: c.iconInk }}>♡</HabitText><HabitText style={{ fontSize: 10, lineHeight: 16, flex: 1, color: c.reminderInk }}><HabitText style={{ fontSize: 10, lineHeight: 16, fontWeight: '700', color: c.dark ? '#C2D1B7' : '#62745B' }}>Make room for what matters.</HabitText> A good habit is one that brings meaning to your own life. Keep it small enough to return to.</HabitText>
        </View></View>
      </View>
    </ScrollView>
    <HabitEditor visible={editorOpen} existing={editing} onClose={() => setEditorOpen(false)} onSave={save} />
    <HabitRemoval habit={removing} onClose={() => setRemoving(null)} onRemove={remove} />
  </SafeAreaView>;
}
const s = StyleSheet.create({ fill: { flex: 1 }, content: { paddingHorizontal: 18, paddingBottom: 27 },
  topbar: { height: 54, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, home: { width: 32, height: 32, borderRadius: 7, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  page: { paddingTop: 27 }, headingRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 24 },
  eyebrow: { fontSize: 9, lineHeight: 12, letterSpacing: 1.45, fontWeight: '700', marginBottom: 9 }, title: { fontSize: 25, lineHeight: 31.25, fontWeight: '700', letterSpacing: -1.2 },
  card: { borderWidth: 1, borderRadius: 9, paddingHorizontal: 15, paddingVertical: 13, flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 62.6 }, symbol: { width: 35, height: 35, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  smallAction: { width: 30, height: 30, borderWidth: 1, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingVertical: 35, paddingHorizontal: 20, borderWidth: 1, borderStyle: 'dashed', borderRadius: 9, alignItems: 'center' },
  reminderPanel: { borderWidth: 1, borderRadius: 9, padding: 14, marginTop: 18 }, reminder: { flexDirection: 'row', gap: 11, borderRadius: 8, padding: 13, alignItems: 'flex-start' },
});

