import React, { useState } from 'react';
import { useColorScheme, View } from 'react-native';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IlluminatedStudyFixture } from '@/features/quran/IlluminatedStudyFixture';
import { DhikrScreen } from '@/features/learn/DhikrScreen';
import { SanctuarySurface } from '@/features/sanctuary/SanctuarySurface';
import { HairlineCradle, type CradleTab } from '@/features/sanctuary/HairlineCradle';
import { PreviewAppearance } from '@/features/sanctuary/material';
import { defaultTrackerState, type TrackerState } from '@/types/tracker';
import { Redirect } from 'expo-router';
import { LoadingState, Screen } from '@/components/ui';
import { AppContext, useApp } from '@/state/AppProvider';

export default function IndexRoute() {
  const { session, loading } = useApp();
  if (process.env.EXPO_PUBLIC_INDEX_EMULATOR === '1' && Constants.expoConfig?.android?.package === 'com.barakah.spiritualtracker.indexqa') return <DhikrFixture />;
  if (loading) return <Screen><LoadingState /></Screen>;
  return <Redirect href={session ? '/(tabs)' : '/(auth)/sign-in'} />;
}

const tabs: CradleTab[] = ([
  ['home', 'Home'], ['quran', 'Quran'], ['listen', 'Listen'], ['dhikr', 'Dhikr'], ['more', 'More'],
] as const).map(([id, label]) => ({ id, icon: id, label, press: () => {} }));

function DhikrFixture() {
  const app = useApp();
  const insets = useSafeAreaInsets();
  const [quran, setQuran] = useState(false);
  const [state, setState] = useState(defaultTrackerState);
  const paper = useColorScheme() === 'light' ? 'light' : 'dark';
  const updateState = (change: (draft: TrackerState) => void) => setState(previous => {
    const draft = JSON.parse(JSON.stringify(previous)) as TrackerState;
    change(draft);
    return draft;
  });
  return <AppContext.Provider value={{ ...app, state, updateState, loading: false }}>
    <PreviewAppearance.Provider value={paper}>
      <StatusBar style={paper === 'dark' ? 'light' : 'dark'} />
      <View style={{ flex: 1 }}>
        {quran ? <IlluminatedStudyFixture onBack={() => setQuran(false)} /> : <SanctuarySurface>
          <DhikrScreen sharedSurface />
          <View testID="dhikr-tab-bar" collapsable={false}><HairlineCradle refined transparent selected="dhikr" insets={insets} tabs={tabs.map(tab => ({
            ...tab, press: () => { if (tab.id === 'quran') setQuran(true); },
          }))} /></View>
        </SanctuarySurface>}
      </View>
    </PreviewAppearance.Provider>
  </AppContext.Provider>;
}
