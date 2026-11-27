import {AccountActions} from '../account/AccountActions';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, View } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useApp } from '@/state/AppProvider';
import { WebButton, WebField, WebPanel, WebScreen, WebText, WebTitle, useWebsiteColors } from '@/components/WebsiteUI';
import { ProfileHeading, ProfileLabel, ProfileNote, ProfileSelect } from './ProfileControls';
import { arabicInitial, prayerMethods } from './profileData';
import AnalyticsScreen from './AnalyticsScreen';
import JourneyPreferences from './JourneyPreferences';
import { hijriAdjustment } from '../home/homePresentation';

export default function ProfileScreen() {
  const router = useRouter();
  const c = useWebsiteColors(); const { session, state, updateState, saveDisplayName, signOut } = useApp();
  const displayName = state.profile.displayName || session?.user.user_metadata?.full_name || session?.user.email?.split('@')[0] || 'Your profile';
  const [showAnalytics, setShowAnalytics] = useState(false); const [name, setName] = useState(displayName);
  const [city, setCity] = useState(state.profile.location?.city ?? ''); const [country, setCountry] = useState(state.profile.location?.country ?? '');
  const [method, setMethod] = useState(String(state.profile.location?.method ?? 3)); const [saving, setSaving] = useState(false);
  const [nameDirty, setNameDirty] = useState(false); const [locationDirty, setLocationDirty] = useState(false);
  // Account hydration can finish after this tab mounts. Refresh untouched fields, never an active edit.
  useEffect(() => { if (!nameDirty) setName(displayName); }, [displayName, nameDirty]);
  const location = state.profile.location;
  useEffect(() => { if (!locationDirty) { setCity(location?.city ?? ''); setCountry(location?.country ?? ''); setMethod(String(location?.method ?? 3)); } }, [location?.city, location?.country, location?.method, locationDirty]);
  useFocusEffect(useCallback(() => { const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (!showAnalytics) return false; setShowAnalytics(false); return true; }); return () => sub.remove(); }, [showAnalytics]));
  async function saveName() {
    if (!name.trim()) return Alert.alert('Add your name', 'Enter a display name for your profile.');
    if (saving) return; setSaving(true);
    try { await saveDisplayName(name.trim()); setNameDirty(false); Alert.alert('Profile updated', 'Your name will appear across Barakah.'); }
    catch (error) { Alert.alert('Could not save profile', error instanceof Error ? error.message : 'Try again.'); }
    finally { setSaving(false); }
  }
  function saveLocation() {
    if (!city.trim() || !country.trim()) return Alert.alert('Complete the location', 'Enter both city and country to calculate prayer times.');
    updateState(draft => { draft.profile.location = { city: city.trim(), country: country.trim(), method: Number(method), methodName: prayerMethods.find(option => option.value === method)?.label }; });
    setLocationDirty(false);
    Alert.alert('Prayer location saved', 'Home will calculate times for this city and method.');
  }
  function handleSignOut() { Alert.alert('Sign out?', 'Your saved tracker data remains linked to your account.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: () => { void signOut().catch(error => Alert.alert('Could not sign out', error instanceof Error ? error.message : 'Please try again.')); } }]); }
  const createdDate = session?.user.created_at ? new Date(session.user.created_at) : null;
  const created = createdDate && !Number.isNaN(createdDate.getTime()) ? createdDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—';
  if (showAnalytics) return <AnalyticsScreen onBack={() => setShowAnalytics(false)} />;
  return <WebScreen section="Profile"><WebTitle eyebrow="Your space, your pace" title="Profile." subtitle="Your account, preferences, and spiritual journey settings." />
    <WebPanel style={{ padding: 14, marginBottom: 13 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}><View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.dark ? '#2B382E' : '#E1E8D9', alignItems: 'center', justifyContent: 'center' }}><WebText style={{ fontSize: 16, lineHeight: 25, fontWeight: '700', color: c.dark ? '#D2DFC4' : '#274A3B', writingDirection: 'rtl' }}>{arabicInitial(displayName)}</WebText></View><View style={{ flex: 1 }}><WebText heading style={{ fontSize: 15, lineHeight: 20.8, fontWeight: '700' }}>{displayName}</WebText><WebText style={{ color: c.muted, fontSize: 11, lineHeight: 14.4, marginTop: 5 }}>{session?.user.email || 'Signed in to Barakah'}</WebText></View></View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 15 }}><WebButton label="View spiritual analytics ↗" secondary onPress={() => setShowAnalytics(true)} style={{ flex: 1, alignSelf: 'stretch', minHeight: 49.6 }} /><WebButton label="Sign out" secondary onPress={handleSignOut} style={{ flex: 1, alignSelf: 'stretch', minHeight: 49.6 }} /></View></WebPanel>
    <WebPanel style={{ marginBottom: 13 }}><ProfileHeading title="Account details" subtitle="Update the name used to greet you across Barakah." /><ProfileLabel first>Display name</ProfileLabel><WebField accessibilityLabel="Display name" value={name} onChangeText={value => { setName(value); setNameDirty(true); }} autoCapitalize="words" maxLength={60} style={{ height: 40 }} />
      <ProfileLabel>Email address</ProfileLabel><WebField accessibilityLabel="Email address" value={session?.user.email || ''} editable={false} selectTextOnFocus autoCapitalize="none" style={{ height: 40 }} />
      <View style={{ marginTop: 17, padding: 12, borderRadius: 7, backgroundColor: c.dark ? '#202B23' : '#F3F5EF', flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><WebText style={{ fontSize: 10, lineHeight: 12.8, color: c.dark ? '#AAB6A9' : '#768175' }}>Account created</WebText><WebText style={{ fontSize: 10, lineHeight: 12.8, fontWeight: '700', color: c.dark ? '#D6E2D0' : '#405747' }}>{created}</WebText></View>
      <WebButton label={saving ? 'Saving…' : 'Save profile'} disabled={saving} onPress={() => void saveName()} style={{ marginTop: 15 }} /></WebPanel>
    <WebPanel style={{ marginBottom: 13 }}><ProfileHeading title="Appearance" subtitle="Choose the theme that feels comfortable for your journey." /><ProfileLabel first>Color theme</ProfileLabel><ProfileSelect label="Color theme" value={state.appearance} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} onChange={value => updateState(draft => { draft.appearance = value === 'dark' ? 'dark' : 'light'; })} /></WebPanel>
    <AccountActions />
    <JourneyPreferences />
    <WebPanel style={{ marginBottom: 13 }}><ProfileHeading title="Islamic date" subtitle="Match your local moon-sighting calendar. This adjusts the displayed Hijri date only, not prayer times or saved daily records." /><ProfileLabel first>Hijri date adjustment</ProfileLabel><ProfileSelect label="Hijri date adjustment" value={String(hijriAdjustment(state.profile.hijriAdjustment))} options={[-2,-1,0,1,2].map(value=>({value:String(value),label:value===0?'No adjustment':`${value>0?'+':''}${value} day${Math.abs(value)===1?'':'s'}`}))} onChange={value=>updateState(draft=>{draft.profile.hijriAdjustment=hijriAdjustment(Number(value));})}/></WebPanel>
    <WebPanel style={{ marginBottom: 13 }}><ProfileHeading title="Prayer times" subtitle="Choose a location and calculation convention for daily prayer times." /><ProfileLabel first>City</ProfileLabel><WebField accessibilityLabel="City" value={city} onChangeText={value => { setCity(value); setLocationDirty(true); }} placeholder="e.g. Bengaluru" autoCapitalize="words" maxLength={120} style={{ height: 40 }} />
      <ProfileLabel>Country</ProfileLabel><WebField accessibilityLabel="Country" value={country} onChangeText={value => { setCountry(value); setLocationDirty(true); }} placeholder="e.g. India" autoCapitalize="words" maxLength={120} style={{ height: 40 }} /><ProfileLabel>Calculation method</ProfileLabel><ProfileSelect label="Calculation method" value={method} options={prayerMethods} onChange={value => { setMethod(value); setLocationDirty(true); }} /><WebButton label="Save prayer location" onPress={saveLocation} style={{ marginTop: 15 }} /></WebPanel>
    <WebPanel style={{ marginBottom: 13 }}><ProfileHeading title="Qur’an reading" subtitle="Your reading position and saved ayahs sync with your Barakah account." /><ProfileNote symbol="۞"><WebText style={{ fontSize: 10, lineHeight: 16, fontWeight: '700', color: c.dark ? '#C7D4C5' : '#405747' }}>{state.quran.progress ? `Last read: ${state.quran.progress.surahName} · ayah ${state.quran.progress.ayah}` : 'Start your reading journey.'}</WebText> Your current reading position is saved when you choose “Set last read” or change a Mushaf page.</ProfileNote><WebButton label="Open Qur’an reader ↗" secondary onPress={() => router.push({pathname:'/quran',params:{resume:String(Date.now())}})} style={{ marginTop: 14 }} /></WebPanel>
    <WebPanel style={{marginBottom:13}}><ProfileHeading title="Your privacy" subtitle="Your reflections and recorded practice belong to your account."/><WebText style={{fontSize:12,lineHeight:19,color:c.muted}}>Saved records are kept on this device and synchronized when the service is available. Signing out keeps pending work associated with its original account. Avoid clearing app storage when sync needs attention.</WebText></WebPanel>
  </WebScreen>;
}

