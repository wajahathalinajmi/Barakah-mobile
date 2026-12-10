import React, { useState } from 'react';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StatusBar, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArchivalSurface } from '@/features/sanctuary/ArchivalSurface';
import { EditorialExpandSheet } from '@/features/sanctuary/EditorialExpandSheet';
import { HairlineCradle } from '@/features/sanctuary/HairlineCradle';
import { InlineSearch } from '@/features/sanctuary/InlineSearch';
import { SilkBookmarkRibbon } from '@/features/sanctuary/SilkBookmarkRibbon';
import { UnifiedBookDock } from '@/features/sanctuary/UnifiedBookDock';
import { PreviewAppearance, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { sanctuaryHaptic } from '@/features/sanctuary/haptics';
import { adhkar } from '@/features/learn/adhkarLibrary';

const refs = [
  { id: 'home', icon: 'home', label: 'Home' },
  { id: 'quran', icon: 'quran', label: 'Quran' },
  { id: 'listen', icon: 'listen', label: 'Listen' },
  { id: 'dhikr', icon: 'dhikr', label: 'Dhikr' },
  { id: 'more', icon: 'more', label: 'More' },
] as const;

function Evidence({ paper, start }: { paper: 'light' | 'dark'; start?: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState('quran');
  const [canvas, setCanvas] = useState(start === 'reader' || start === 'sheet');
  const [open, setOpen] = useState(start === 'sheet');
  const [saved, setSaved] = useState(false);
  const [query, updateQuery] = useState('');
  const theme = useSanctuaryTheme();
  const insets = useSafeAreaInsets();
  const entry = adhkar[0];

  return <ArchivalSurface>
    <StatusBar barStyle={paper === 'light' ? 'dark-content' : 'light-content'} />
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      {canvas ? <View style={{ flex: 1 }}>
        <SilkBookmarkRibbon saved={saved} onToggle={() => setSaved(value => !value)} />
        <Pressable accessibilityRole="button" onPress={() => setCanvas(false)} style={{
          paddingVertical: 10, marginLeft: 22, alignSelf: 'flex-start',
        }}>
          <Text style={[typography.ui, { color: theme.ink }]}>← Back</Text>
        </Pressable>
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 30 }}>
          <Text style={[typography.arabic, { fontSize: 28, lineHeight: 61.6, color: theme.ink }]}>{entry.content}</Text>
          <Text style={[typography.editorial, { fontSize: 19, lineHeight: 31.54, color: theme.ink }]}>{entry.translation}</Text>
          <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={{ paddingVertical: 14, alignSelf: 'flex-start' }}>
            <Text style={[typography.ui, { color: theme.gold, fontSize: 11.5 }]}>Virtue &amp; Context ↗</Text>
          </Pressable>
        </View>
        <UnifiedBookDock controls={[
          { label: 'Return to index', icon: 'view', onPress: () => setCanvas(false) },
          { label: 'Open source', text: String(entry.order), onPress: () => setOpen(true) },
          { label: saved ? 'Remove bookmark' : 'Bookmark', text: saved ? '◆' : '◇', onPress: () => setSaved(value => !value) },
        ]} />
      </View> : <>
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 10 }}>
          <Text accessibilityRole="header" style={[typography.editorial, {
            color: theme.ink, fontSize: 29, lineHeight: 34.22, letterSpacing: -0.29,
          }]}>{refs.find(tab => tab.id === selected)?.label}</Text>
          {__DEV__ && <Pressable accessibilityRole="button" onPress={() => router.setParams({ paper: paper === 'light' ? 'dark' : 'light' })}
            style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
            <Text style={[typography.ui, { color: theme.ink }]}>{paper === 'light' ? 'Use dark theme' : 'Use light theme'}</Text>
          </Pressable>}
          <InlineSearch label="Search" placeholder="Search by Surah name or number..." value={query} onChangeText={updateQuery} />
          <Pressable accessibilityRole="button" onPress={() => setCanvas(true)} style={{ paddingVertical: 14, alignSelf: 'flex-start' }}>
            <Text style={[typography.editorialItalic, { color: theme.secondary, fontSize: 15 }]}>Open reading surface →</Text>
          </Pressable>
        </View>
        <HairlineCradle insets={insets} selected={selected} tabs={refs.map(tab => ({ ...tab, press: () => {
          if (selected !== tab.id) sanctuaryHaptic('selection');
          setSelected(tab.id);
        } }))} />
      </>}
    </SafeAreaView>
    <EditorialExpandSheet open={open} onClose={() => setOpen(false)} title="Virtue & Context">
      <Text style={[typography.editorial, { color: theme.ink, fontSize: 19, lineHeight: 31.54 }]}>{entry.fadl || entry.source}</Text>
    </EditorialExpandSheet>
  </ArchivalSurface>;
}

export default function SanctuaryEvidenceRoute() {
  const params = useLocalSearchParams<{ paper?: string; start?: string }>();
  if (!__DEV__ && process.env.EXPO_PUBLIC_SANCTUARY_EVIDENCE !== '1') return <Redirect href="/" />;
  const paper = params.paper === 'light' ? 'light' : 'dark';
  return <PreviewAppearance.Provider value={paper}>
    <Evidence key={paper + ':' + params.start} paper={paper} start={params.start} />
  </PreviewAppearance.Provider>;
}
