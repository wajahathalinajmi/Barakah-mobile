import { PracticeSettings } from '../practice/PracticeSettings';
import React, { useRef } from 'react';
import { View, Switch } from 'react-native';
import { useApp } from '@/state/AppProvider';
import { WebPanel, WebText } from '@/components/WebsiteUI';
import { ProfileHeading, ProfileLabel, ProfileSelect } from './ProfileControls';
import { resolveJourneyFlag } from '@/config/featureFlags';
import { readJourney, updateJourneyPreferences } from '../journey/preferences';
import { activities, type JourneyPreferences as Preferences, type Practice } from '../journey/types';
export const journeyLabels = { prayer: 'Upcoming prayer', 'morning-adhkar': 'Morning adhkar', 'evening-adhkar': 'Evening adhkar', quran: 'Quran reading', dhikr: 'Dhikr routine', reflection: 'Evening reflection' };
export default function JourneyPreferences() {
  const { state, session, loading, updateState } = useApp();
  const owner = session?.user.id ?? null, currentOwner = useRef(owner); currentOwner.current = owner;
  const read = readJourney(state.journey, Date.now());
  const access = resolveJourneyFlag({ session, ownerId: owner, ready: !loading, now: Date.now(), optedIn: read.preferences.enabled, supported: read.supported, developmentRuntime: typeof __DEV__ !== 'undefined' && __DEV__ });
  if (!access.eligible) return null;
  const p = read.preferences;
  const write = (patch: Partial<Preferences>) => {
    if (!owner || currentOwner.current !== owner || !resolveJourneyFlag({session,ownerId:owner,ready:!loading,now:Date.now(),optedIn:p.enabled,supported:read.supported,developmentRuntime:typeof __DEV__ !== 'undefined' && __DEV__}).eligible) return;
    updateState(draft => { draft.journey = updateJourneyPreferences(draft.journey, patch, Date.now()); });
  };
  const toggle = (label: string, value: boolean, onChange: (v: boolean) => void) => <View key={label} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 }}><WebText style={{ flex: 1 }}>{label}</WebText><Switch accessibilityLabel={label} value={value} onValueChange={onChange} /></View>;
  return <><WebPanel style={{ marginBottom: 13 }}><ProfileHeading title="Spiritual journey" subtitle="Optional gentle suggestions. These app preferences do not define prescribed religious timings." />
    {toggle('Contextual suggestions', p.enabled, enabled => write({ enabled }))}
    {activities.map(a => toggle(journeyLabels[a], p.categories[a] === true, enabled => write({ categories: { [a]: enabled } })))}
    {toggle('Include morning routine', p.routines?.morning === true, morning => write({ routines: { morning } }))}
    {toggle('Include evening routine', p.routines?.evening === true, evening => write({ routines: { evening } }))}
    {(['quran','dhikr','reflection'] as Practice[]).map(a => <View key={a}><ProfileLabel>{`${journeyLabels[a]} preferred window`}</ProfileLabel><ProfileSelect label={`${journeyLabels[a]} preferred window`} value={p.windows?.[a]?.[0]?.id ?? ''} options={[{ value: '', label: 'No preferred time' }, { value: 'morning', label: 'Morning (06:00–11:00)' }, { value: 'afternoon', label: 'Afternoon (12:00–17:00)' }, { value: 'evening', label: 'Evening (18:00–22:00)' }]} onChange={id => { const times: Record<string, string[]> = { morning: ['06:00','11:00'], afternoon: ['12:00','17:00'], evening: ['18:00','22:00'] }; write({ windows: { [a]: id && times[id] ? [{ id, start: times[id][0], end: times[id][1] }] : [] } }); }} /></View>)}
    {state.tasbeeh.map(counter => toggle(`Include ${counter.name}`, p.routines?.counterIds?.includes(counter.id) === true, enabled => write({ routines: { counterIds: enabled ? [...(p.routines?.counterIds ?? []), counter.id] : (p.routines?.counterIds ?? []).filter(id => id !== counter.id) } })))}
  </WebPanel>{access.spiritualJourneyEnabled&&<PracticeSettings key={owner} access={access}/>}</>;
}
