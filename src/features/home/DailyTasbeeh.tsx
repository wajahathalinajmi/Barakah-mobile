import React, { useMemo, useState } from 'react';
import { Alert, Keyboard, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useApp } from '@/state/AppProvider';
import { WebButton, WebField, WebPanel, WebText, useWebsiteColors } from '@/components/WebsiteUI';
import { addDailyCounter, cleanDhikrName, countersForDay, deleteDailyDhikrRecord, deleteSavedDhikrName, hideDailyCounter, incrementDailyCounter, rememberedDhikrNames, type DailyCounter } from './tasbeehData';
import { friendlyDay, HomeHeading } from './HomeComponents';

export default function DailyTasbeeh({ date, focusCounterId }: { date: string; focusCounterId?: string }) {
  const c = useWebsiteColors(); const { state, updateState } = useApp();
  const [name, setName] = useState(''); const [showNames, setShowNames] = useState(false); const [message, setMessage] = useState('');
  const daily = countersForDay(state, date);
  const counters = focusCounterId ? [...daily.filter(c=>c.id===focusCounterId),...daily.filter(c=>c.id!==focusCounterId)] : daily;
  const history = state.tasbeehHistory.filter(row => row.date === date);
  const savedNames = useMemo(() => rememberedDhikrNames(state), [state.tasbeeh, state.tasbeehHistory, state.tasbeehNameExclusions]);
  const suggestions = savedNames.filter(item => item.toLocaleLowerCase().includes(name.trim().toLocaleLowerCase()));

  function add() {
    const cleaned = cleanDhikrName(name);
    if (!cleaned) { setShowNames(true); setMessage(savedNames.length ? 'Choose a saved dhikr or type a new name.' : 'Type the dhikr you would like to count.'); return; }
    if (counters.some(row => row.name.toLocaleLowerCase() === cleaned.toLocaleLowerCase())) { setMessage('This dhikr already has a counter for this day.'); return; }
    updateState(draft => { addDailyCounter(draft, date, cleaned); });
    setName(''); setShowNames(false); setMessage(''); Keyboard.dismiss();
  }
  function remove(item: DailyCounter) {
    Alert.alert('Remove this day’s counter?', `${item.name} will be removed from this day’s tiles. Its count stays in Remembered dhikr, and its name remains available to use again.`, [
      { text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => updateState(draft => { hideDailyCounter(draft, date, item.id); }) },
    ]);
  }

  function deleteName(item: string) {
    Alert.alert('Delete saved dhikr name?', `Remove “${item}” from the reusable name list? Existing daily counters and past counts will remain.`, [
      { text: 'Cancel', style: 'cancel' }, { text: 'Delete name', style: 'destructive', onPress: () => { updateState(draft => { deleteSavedDhikrName(draft, item); }); if (name === item) setName(''); } },
    ]);
  }
  function deleteRecord(item: DailyCounter) {
    Alert.alert('Delete this day’s record?', `Delete ${item.name} and its ${item.count} recitations for ${friendlyDay(item.date)}? This also removes its counter for that date. Other dates and saved names will remain.`, [
      { text: 'Cancel', style: 'cancel' }, { text: 'Delete record', style: 'destructive', onPress: () => updateState(draft => { deleteDailyDhikrRecord(draft, item.date, item.id); }) },
    ]);
  }

  return <>
    <HomeHeading title="Tasbeeh" subtitle="Tap a counter to remember · totals stay saved" />
    <WebPanel style={{ padding: 14, marginBottom: 0 }}>
      {counters.length ? <View style={styles.grid}>{counters.map(item => <View key={item.id} style={styles.counterWrap}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}, ${item.count} recitations on ${friendlyDay(date)}. Tap to add one.`} onPress={() => updateState(draft => { incrementDailyCounter(draft, date, item.id); })} style={({ pressed }) => [styles.counter, { borderColor: c.dark ? '#354438' : '#E8EBE2', backgroundColor: c.secondary, backgroundImage: c.dark ? 'linear-gradient(145deg, #26342a, #202b23)' : 'linear-gradient(145deg, #f7f8f2, #eef2e8)', transform: [{ scale: pressed ? .98 : 1 }] }]}>
          <WebText style={{ color: c.dark ? '#A5B1A5' : '#788578', fontSize: 10, lineHeight: 14, fontWeight: '700', paddingHorizontal: 15, textAlign: 'center' }}>{item.name}</WebText><WebText heading style={{ color: c.dark ? '#E2EBDF' : '#304B3A', fontSize: 34, lineHeight: 46, fontWeight: '700', marginTop: 8, marginBottom: 4 }}>{item.count}</WebText><WebText style={{ color: c.dark ? '#A5B1A5' : '#788578', fontSize: 9, lineHeight: 13 }}>Tap anywhere to count</WebText>
        </Pressable><Pressable accessibilityRole="button" accessibilityLabel={`Remove ${item.name} counter for this day`} onPress={() => remove(item)} hitSlop={6} style={[styles.remove, { backgroundColor: c.panel }]}><WebText style={{ fontSize: 16, lineHeight: 20, color: c.muted }}>×</WebText></Pressable>
      </View>)}</View> : <WebText style={{ padding: 14, color: c.muted, fontSize: 11, lineHeight: 16 }}>Add a dhikr name to begin counting.</WebText>}
      <View style={{ flexDirection: 'row', alignItems: 'stretch', gap: 8, marginTop: 12 }}><WebField accessibilityLabel="Name a dhikr to count" accessibilityRole="combobox" accessibilityState={{ expanded: showNames }} value={name} onChangeText={value => { setName(value); setShowNames(true); setMessage(''); }} onFocus={() => setShowNames(true)} onSubmitEditing={add} returnKeyType="done" placeholder="Name a dhikr to count" maxLength={80} style={{ flex: 1, minWidth: 0, fontSize: 12, minHeight: 40 }} /><WebButton label="Add counter" secondary onPress={add} style={{ alignSelf: 'stretch', paddingHorizontal: 14 }} /></View>
      {!!savedNames.length && <Pressable accessibilityRole="button" accessibilityLabel="Choose a previously remembered dhikr" accessibilityState={{ expanded: showNames }} onPress={() => { setShowNames(value => !value); Keyboard.dismiss(); }} hitSlop={6} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}><WebText style={{ fontSize: 10, lineHeight: 14, color: c.dark ? '#C2D1B7' : '#5C775E' }}>Previously remembered dhikr {showNames ? '⌃' : '⌄'}</WebText></Pressable>}
      {showNames && suggestions.length > 0 && <View style={{ borderWidth: 1, borderColor: c.fieldLine, backgroundColor: c.field, borderRadius: 7, marginTop: 4, overflow: 'hidden' }}><ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" style={{ maxHeight: 192 }}>{suggestions.map(item => <View key={item} style={{ flexDirection: 'row', alignItems: 'center' }}><Pressable accessibilityRole="button" accessibilityLabel={`Use ${item}`} onPress={() => { setName(item); setShowNames(false); setMessage(''); Keyboard.dismiss(); }} style={({ pressed }) => ({ flex: 1, minHeight: 44, paddingVertical: 12, paddingHorizontal: 12, backgroundColor: pressed ? c.secondary : c.field })}><WebText style={{ fontSize: 11, lineHeight: 16 }}>{item}</WebText></Pressable><Pressable accessibilityRole="button" accessibilityLabel={`Delete saved name ${item}`} onPress={() => deleteName(item)} style={styles.deleteAction}><WebText style={{ color: c.muted, fontSize: 10 }}>Delete</WebText></Pressable></View>)}</ScrollView></View>}
      {!!message && <WebText accessibilityLiveRegion="polite" style={{ marginTop: 8, fontSize: 10, lineHeight: 15, color: c.muted }}>{message}</WebText>}
    </WebPanel>
    <HomeHeading title="Remembered dhikr" subtitle="Your counts, kept by day and dhikr name" />
    <WebPanel style={{ paddingVertical: 3, paddingHorizontal: 13 }}>{history.length ? history.map((item, index) => <View key={`${item.id}-${item.date}`} style={[styles.historyRow, { borderBottomWidth: index === history.length - 1 ? 0 : 1, borderColor: c.line }]}>
      <WebText style={{ width: 72, fontSize: 9, lineHeight: 13, color: c.dark ? '#A5B1A5' : '#8B9587' }}>{friendlyDay(item.date)}</WebText><View style={{ flex: 1, gap: 5 }}><WebText style={{ fontSize: 10, lineHeight: 14, fontWeight: '700', color: c.dark ? '#E2EBDF' : '#405344' }}>{item.name}</WebText><WebText style={{ fontSize: 9, lineHeight: 13, color: c.dark ? '#A5B1A5' : '#798477' }}>{item.count} recitations</WebText></View><Pressable accessibilityRole="button" accessibilityLabel={`Delete ${item.name} record for ${friendlyDay(item.date)}`} onPress={() => deleteRecord(item)} style={styles.deleteAction}><WebText style={{ color: c.muted, fontSize: 10 }}>Delete</WebText></Pressable>
    </View>) : <WebText style={{ paddingVertical: 14, color: c.muted, fontSize: 10, lineHeight: 16 }}>Your counted dhikr for this day will appear here. Use the date arrows to revisit earlier days.</WebText>}</WebPanel>
  </>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  counterWrap: { flexGrow: 1, flexBasis: 150, position: 'relative' },
  counter: { width: '100%', minHeight: 138, paddingVertical: 17, paddingHorizontal: 14, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  remove: { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  historyRow: { minHeight: 58, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  deleteAction: { minHeight: 44, minWidth: 44, paddingHorizontal: 6, justifyContent: 'center', alignItems: 'center' },
});
