import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useApp } from '@/state/AppProvider';
import { useHomeDay } from '@/features/home/useHomeDay';
import { deleteDailyDhikrRecord } from '@/features/home/tasbeehData';
import { friendlyDay } from '@/features/home/HomeComponents';
import { shiftDate } from '@/utils/dates';
import { Copy, Panel, useLearnColors } from './LearnUI';

export function DhikrDayHistory() {
  const c = useLearnColors(); const { state, updateState } = useApp();
  const { today, selectedDate, setSelectedDate } = useHomeDay();
  const records = state.tasbeehHistory.filter(item => item.date === selectedDate);
  function remove(id: string, name: string, count: number) {
    Alert.alert('Delete this day’s record?', `Delete ${name} and its ${count} recitations for ${friendlyDay(selectedDate)}? Its counter for this date will also be removed. Other days and saved names will remain.`, [
      { text: 'Cancel', style: 'cancel' }, { text: 'Delete record', style: 'destructive', onPress: () => updateState(draft => { deleteDailyDhikrRecord(draft, selectedDate, id); }) },
    ]);
  }
  return <View style={{ marginBottom: 17 }}><Copy heading accessibilityRole="header" style={{ fontSize: 14, fontWeight: '700' }}>Remembered dhikr</Copy><Copy style={{ color: c.muted, fontSize: 10, marginTop: 4 }}>Your counts for the selected day</Copy>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 10 }}><Pressable accessibilityRole="button" accessibilityLabel="Previous dhikr history day" onPress={() => setSelectedDate(day => shiftDate(day, -1))} style={{ minWidth: 44, minHeight: 36, borderRadius: 7, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center' }}><Copy>‹</Copy></Pressable><Copy style={{ flex: 1, textAlign: 'center', fontSize: 10, color: c.link }}>{selectedDate === today ? 'Today' : friendlyDay(selectedDate)}</Copy><Pressable accessibilityRole="button" accessibilityLabel="Next dhikr history day" disabled={selectedDate === today} onPress={() => setSelectedDate(day => shiftDate(day, 1))} style={{ minWidth: 44, minHeight: 36, borderRadius: 7, backgroundColor: c.soft, alignItems: 'center', justifyContent: 'center', opacity: selectedDate === today ? .4 : 1 }}><Copy>›</Copy></Pressable></View>
    <Panel style={{ marginBottom: 0 }}>{records.length ? records.map((item, index) => <View key={`${item.id}-${item.date}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderTopWidth: index ? 1 : 0, borderColor: c.line }}><Copy style={{ fontSize: 9, color: c.muted, width: 68 }}>{friendlyDay(item.date)}</Copy><View style={{ flex: 1 }}><Copy style={{ fontSize: 10, fontWeight: '700' }}>{item.name}</Copy><Copy style={{ fontSize: 9, color: c.muted }}>{item.count} recitations</Copy></View><Pressable accessibilityRole="button" accessibilityLabel={`Delete ${item.name} history for ${friendlyDay(item.date)}`} onPress={() => remove(item.id, item.name, item.count)} style={{ minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' }}><Copy style={{ fontSize: 10, color: c.muted }}>Delete</Copy></Pressable></View>) : <Copy style={{ color: c.muted, fontSize: 10, lineHeight: 16 }}>No remembered dhikr for this day. Use the arrows to view earlier counts.</Copy>}</Panel>
  </View>;
}
