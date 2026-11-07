import {useReducedMotion} from '@/components/ScrollTools';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, View } from 'react-native';
import { requireNativeModule } from 'expo';
import * as Sharing from 'expo-sharing';
import { useApp } from '@/state/AppProvider';
import { WebButton, WebPanel, WebScreen, WebText, WebTitle, useWebsiteColors } from '@/components/WebsiteUI';
import { milestones, rewardSnapshot, type Milestone } from './rewardsData';

export default function RewardsScreen() {
  const reduceMotion=useReducedMotion(); const c = useWebsiteColors(); const { state, session } = useApp();
  const { current, best, earned, next } = rewardSnapshot(state);
  const [includeName, setIncludeName] = useState(false); const [selected, setSelected] = useState<Milestone | null>(null);
  const [poster, setPoster] = useState(''); const [busy, setBusy] = useState(false);
  async function openPoster(item: Milestone) {
    if (busy || best < item.days) return;
    setBusy(true);
    try {
      const module = requireNativeModule<{ createMilestonePoster(days: number, title: string, color: string, name: string): Promise<string> }>('BarakahQuranText');
      const name = includeName ? (state.profile.displayName || session?.user.user_metadata?.full_name || '').trim() : '';
      const uri = await module.createMilestonePoster(item.days, item.title, item.color, name);
      setPoster(uri); setSelected(item);
    } catch { Alert.alert('Could not create poster', 'Please try again in a moment.'); }
    finally { setBusy(false); }
  }
  async function sharePoster() {
    if (!poster || busy) return;
    setBusy(true);
    try { if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(poster, { mimeType: 'image/png', dialogTitle: 'Share your Barakah milestone' }); else Alert.alert('Sharing unavailable', 'Sharing is not available on this device.'); }
    catch (error) { if (!(error instanceof Error && /cancel|dismiss|abort/i.test(error.message))) Alert.alert('Could not share poster', 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <WebScreen section="Rewards"><WebTitle eyebrow="Celebrate the small steps" title="Your rewards." subtitle="Gentle milestones for showing up, one day at a time." />
    <View style={{ minHeight: 165, padding: 19, borderRadius: 13, backgroundColor: '#274A3B', flexDirection: 'row', alignItems: 'center', overflow: 'hidden', marginBottom: 20 }}>
      <View pointerEvents="none" style={{ position: 'absolute', width: 406, height: 406, borderRadius: 203, borderWidth: 30, borderColor: '#FFFFFF06', right: 22, top: -238 }} />
      <View pointerEvents="none" style={{ position: 'absolute', width: 346, height: 346, borderRadius: 173, borderWidth: 28, borderColor: '#FFFFFF08', right: 52, top: -208 }} />
      <View pointerEvents="none" style={{ position: 'absolute', width: 290, height: 290, borderRadius: 145, borderWidth: 1, borderColor: '#FFFFFF18', right: 80, top: -180 }} />
      <View style={{ flex: 1, zIndex: 1 }}><WebText style={{ fontSize: 9, lineHeight: 12, letterSpacing: 1.4, fontWeight: '700', color: c.dark ? '#A1AFA2' : '#C6D1B3' }}>YOUR PRACTICE STREAK</WebText>
        <WebText heading style={{ fontSize: 40, lineHeight: 40, fontWeight: '700', marginTop: 9, color: '#F4F3DE' }}>{current}<WebText heading style={{ fontSize: 18, lineHeight: 24, fontWeight: '500', color: '#F4F3DE' }}> days</WebText></WebText>
        <WebText style={{ fontSize: 12, lineHeight: 19.2, marginTop: 10, color: '#D4DECE' }}>{current ? 'You are building a steady rhythm. Keep returning with intention.' : 'Complete one intention today to begin your streak.'}</WebText></View>
      <View style={{ width: 64, height: 64, borderRadius: 32, borderWidth: 1, borderColor: '#DCE8B656', alignItems: 'center', justifyContent: 'center' }}><WebText style={{ color: '#DFE4BB', fontSize: 34, lineHeight: 44 }}>✳</WebText></View>
    </View>
    <WebPanel style={{ padding: 17, marginBottom: 29 }}><View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}><View style={{ flex: 1 }}><WebText style={{ fontSize: 9, lineHeight: 12, letterSpacing: 1.45, color: c.muted, fontWeight: '700', marginBottom: 9 }}>NEXT MILESTONE</WebText><WebText heading style={{ fontSize: 14, lineHeight: 19.2, fontWeight: '600' }}>{next ? `${next.days} days · ${next.title}` : 'Every day is a milestone'}</WebText></View><WebText heading style={{ fontSize: 17, lineHeight: 24, fontWeight: '700', color: c.dark ? '#C2D1B7' : '#6F8258' }}>{best}{next ? ` / ${next.days}` : ' days'}</WebText></View>
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: next?.days ?? best, now: best }} style={{ height: 5, borderRadius: 3, backgroundColor: c.dark ? '#2B372E' : '#EDF0E7', overflow: 'hidden', marginTop: 14 }}><View style={{ height: 5, width: `${next ? Math.min(100, Math.round(best / next.days * 100)) : 100}%`, backgroundColor: '#8D9E73' }} /></View>
      <WebText style={{ marginTop: 10, fontSize: 10, lineHeight: 16, color: c.muted }}>A day counts when you complete at least one intention. Rewards are based on your longest daily practice streak.</WebText></WebPanel>
    <View style={{ marginBottom: 11 }}><WebText heading accessibilityRole="header" style={{ fontSize: 14, lineHeight: 19.2, fontWeight: '700' }}>Milestone collection</WebText><WebText style={{ fontSize: 10, lineHeight: 13, color: c.muted, marginTop: 4 }}>{earned.length} of 6 badges earned · Best streak {best} days</WebText></View>
    <View style={{ gap: 12 }}>{milestones.map(item => { const unlocked = best >= item.days; return <WebPanel key={item.days} style={{ padding: 13, minHeight: 116, borderRadius: 11, backgroundColor: c.dark ? (unlocked ? '#19221C' : '#172019') : unlocked ? '#FFF' : '#F8F9F4' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ width: 54, height: 54, borderRadius: 27, borderWidth: unlocked ? 4 : 0, borderColor: c.dark ? '#FFFFFF38' : '#FFFFFF66', backgroundColor: c.dark ? '#2B372E' : unlocked ? item.color : '#EBEFE4', alignItems: 'center', justifyContent: 'center' }}><WebText style={{ color: unlocked ? '#FFF' : c.dark ? '#AAB6A5' : '#9AA88B', fontSize: unlocked ? 24 : 20, lineHeight: 32 }}>{unlocked ? '✦' : '·'}</WebText></View>
        <View style={{ flex: 1 }}><WebText style={{ fontSize: 8, lineHeight: 11, fontWeight: '700', letterSpacing: 1, color: c.dark ? '#A1AFA2' : '#8A9580' }}>{item.tier} · {unlocked ? 'EARNED' : 'MILESTONE'}</WebText><WebText heading style={{ fontSize: 12, lineHeight: 16.8, fontWeight: '700', marginTop: 5 }}>{item.title}</WebText><WebText style={{ fontSize: 10, lineHeight: 14, color: c.muted, marginTop: 4 }}>{item.days} consecutive days</WebText></View></View>
      {unlocked ? <WebButton label={busy ? 'Preparing…' : 'Share poster ↗'} secondary small disabled={busy} onPress={() => void openPoster(item)} style={{ marginLeft: 68, marginTop: 12, minHeight: 30, paddingHorizontal: 9, paddingVertical: 7 }} /> : <WebText style={{ marginLeft: 68, marginTop: 10, fontSize: 10, lineHeight: 14, color: c.muted }}>{item.days} days</WebText>}
    </WebPanel>; })}</View>
    <WebPanel style={{ marginTop: 17, paddingVertical: 16 }}>{earned.length ? <><Pressable accessibilityRole="checkbox" accessibilityState={{ checked: includeName }} hitSlop={8} onPress={() => setIncludeName(value => !value)} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><View style={{ width: 13, height: 13, borderWidth: 1, borderRadius: 2, borderColor: c.muted, backgroundColor: includeName ? '#6F8258' : c.field, alignItems: 'center', justifyContent: 'center' }}>{includeName && <WebText style={{ fontSize: 10, lineHeight: 12, color: '#FFF' }}>✓</WebText>}</View><WebText style={{ fontSize: 11 }}>Add my name to shared posters</WebText></Pressable><WebText style={{ fontSize: 10, lineHeight: 16, marginTop: 9, color: c.muted }}>Posters include the Barakah name and your milestone. Your name is left off unless you choose to add it.</WebText></> : <WebText style={{ color: c.muted, fontSize: 10, lineHeight: 16 }}>♡  Your first badge is three days away. Complete one intention each day to earn your first shareable milestone.</WebText>}</WebPanel>
    <Modal visible={!!selected} transparent animationType={reduceMotion?'none':'fade'} onRequestClose={() => { if (!busy) setSelected(null); }}><View style={{ flex: 1, backgroundColor: '#0009', padding: 20, justifyContent: 'center' }}><WebPanel style={{ padding: 18, maxHeight: '90%' }}><ScrollView showsVerticalScrollIndicator={false}><View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}><WebText heading accessibilityRole="header" style={{ flex: 1, fontSize: 16, lineHeight: 23, fontWeight: '700' }}>Share a milestone</WebText><Pressable accessibilityRole="button" accessibilityLabel="Close poster preview" hitSlop={10} onPress={() => setSelected(null)}><WebText style={{ fontSize: 24, lineHeight: 28 }}>×</WebText></Pressable></View>
      {!!poster && <Image source={{ uri: poster }} accessibilityLabel={`${selected?.title}, ${selected?.days} day Barakah milestone poster`} resizeMode="contain" style={{ width: '100%', aspectRatio: 1080 / 1350 }} />}
      <WebText style={{ fontSize: 10, lineHeight: 16, color: c.muted, marginVertical: 12 }}>1080 × 1350 PNG · Your name is {includeName ? 'included' : 'left off'}.</WebText><WebButton label={busy ? 'Preparing…' : 'Share poster ↗'} disabled={busy} onPress={() => void sharePoster()} />{busy && <ActivityIndicator color={c.accent} />}</ScrollView></WebPanel></View></Modal>
  </WebScreen>;
}
