import React, { useState } from 'react';
import { Pressable, Text, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HairlineCradle, type CradleTab } from '@/features/sanctuary/HairlineCradle';
import { PreviewAppearance } from '@/features/sanctuary/material';
import type { QuranChapter } from '@/services/quranChapters';
import { IlluminatedStudyFixture } from './IlluminatedStudyFixture';
import { QuietSurahIndex } from './QuietSurahIndex';

// Metadata transcribed from the approved HTML for deterministic, offline review.
const chapters: QuranChapter[] = ([
  [1, 'Al-Fatihah', 'الفَاتِحَة', 'The Opening', 7, 'Meccan'],
  [2, 'Al-Baqarah', 'البَقَرَة', 'The Cow', 286, 'Medinan'],
  [3, "Ali 'Imran", 'آل عِمْرَان', 'Family of Imran', 200, 'Medinan'],
  [4, 'An-Nisa', 'النِّسَاء', 'The Women', 176, 'Medinan'],
  [5, "Al-Ma'idah", 'المَائِدَة', 'The Table Spread', 120, 'Medinan'],
  [6, "Al-An'am", 'الأَنْعَام', 'The Cattle', 165, 'Meccan'],
  [7, "Al-A'raf", 'الأَعْرَاف', 'The Heights', 206, 'Meccan'],
  [8, 'Al-Anfal', 'الأَنْفَال', 'The Spoils of War', 75, 'Medinan'],
  [9, 'At-Tawbah', 'التَّوْبَة', 'The Repentance', 129, 'Medinan'],
  [18, 'Al-Kahf', 'الكَهْف', 'The Cave', 110, 'Meccan'],
  [36, 'Ya-Sin', 'يٰسٓ', 'Ya, Seen', 83, 'Meccan'],
  [55, 'Ar-Rahman', 'الرَّحْمٰنُ', 'The Most Merciful', 78, 'Medinan'],
  [67, 'Al-Mulk', 'المُلْك', 'The Sovereignty', 30, 'Meccan'],
] as const).map(([number, englishName, name, englishNameTranslation, numberOfAyahs, revelationType]) => ({
  number, englishName, name, englishNameTranslation, numberOfAyahs, revelationType,
}));
const bookmarks = [
  { surahId: 18, surahName: 'Al-Kahf', ayah: 10, page: 293 },
  { surahId: 36, surahName: 'Ya-Sin', ayah: 1, page: 440 },
  { surahId: 55, surahName: 'Ar-Rahman', ayah: 13, page: 531 },
  { surahId: 67, surahName: 'Al-Mulk', ayah: 14, page: 562 },
];
const progress = bookmarks[3];
const tabs: CradleTab[] = ([
  ['home', 'Home'], ['quran', 'Quran'], ['listen', 'Listen'], ['dhikr', 'Dhikr'], ['more', 'More'],
] as const).map(([icon, label]) => ({ id: icon, icon, label, press: () => {} }));

export function QuietIndexFixture() {
  const paper = useColorScheme() === 'light' ? 'light' : 'dark';
  const insets = useSafeAreaInsets();
  const [selection, setSelection] = useState('');
  const [reader, setReader] = useState(false);
  return <PreviewAppearance.Provider value={paper}>
    <StatusBar style={paper === 'dark' ? 'light' : 'dark'} />
    <View style={{ flex: 1 }}>
      {reader ? <IlluminatedStudyFixture onBack={() => setReader(false)} /> : selection ? <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text accessibilityRole="header">{selection}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to index" onPress={() => setSelection('')}>
          <Text>Back to index</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setReader(true)} style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text>Open Illuminated Study fixture</Text>
        </Pressable>
      </View> : <>
        <QuietSurahIndex chapters={chapters} bookmarks={bookmarks} progress={progress}
          onContinue={() => setSelection('Continue: Al-Mulk 14')}
          onSurah={chapter => setSelection(`Surah: ${chapter.englishName}`)}
          onJuz={juz => setSelection(`Juz: ${juz}`)}
          onBookmark={bookmark => setSelection(`Saved: ${bookmark.surahName} ${bookmark.ayah}`)} />
        <HairlineCradle quietIndex selected="quran" insets={insets} tabs={tabs} />
      </>}
    </View>
  </PreviewAppearance.Provider>;
}
