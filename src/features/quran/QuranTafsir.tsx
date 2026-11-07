import React, { useRef } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useQuranColors } from './useQuranColors';
import { QuranText } from './QuranText';
import { BackToTop, usePageScroll, useReducedMotion } from '@/components/ScrollTools';

export function QuranTafsir({ verseKey, surahName, ayah, text, loading, onClose, error, onRetry }: {
  verseKey: string; surahName?: string; ayah?: { text: string; translation?: string };
  text: string; loading: boolean; onClose: () => void; error?:string; onRetry?:()=>void;
}) {
  const reduceMotion=useReducedMotion(); const c = useQuranColors();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null); const pageScroll = usePageScroll(scroll, verseKey);
  const body = { fontFamily: 'QuranBody', color: c.dark ? '#D2DDD2' : '#566258', fontSize: 14, lineHeight: 25 };
  return <Modal visible={!!verseKey} presentationStyle="fullScreen" animationType={reduceMotion?'none':'slide'} onRequestClose={onClose}>
    <SafeAreaProvider style={{ flex: 1 }}>
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={{ flex: 1, backgroundColor: c.background }}>
        <View style={{ paddingHorizontal: 18, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: c.line }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back to Qur’an verses" onPress={onClose} style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 7, backgroundColor: c.dark ? '#263329' : '#F3F5EF' }}>
            <Text style={{ fontFamily: 'QuranBody', color: c.accent, fontSize: 12, fontWeight: '600' }}>← Back to verses</Text>
          </Pressable>
        </View>
        <ScrollView ref={scroll} onScroll={pageScroll.onScroll} scrollEventThrottle={100} key={verseKey} testID="tafsir-reader" style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 18, paddingBottom: 80, flexGrow: 1 }} showsVerticalScrollIndicator keyboardShouldPersistTaps="handled">
          <Text style={{ fontFamily: 'QuranBody', color: c.muted, fontSize: 10, letterSpacing: 1.45, fontWeight: '700', marginBottom: 6 }}>QUR’AN COMMENTARY</Text>
          <Text accessibilityRole="header" style={{ fontFamily: 'QuranHeading', color: c.text, fontSize: 24, fontWeight: '700', letterSpacing: -0.6 }}>Tafsir Ibn Kathir<Text style={{ color: '#9EAA74' }}>.</Text></Text>
          <Text style={{ fontFamily: 'QuranBody', color: c.muted, fontSize: 12, marginTop: 5, marginBottom: 18 }}>{surahName} · Ayah {verseKey.split(':')[1]}</Text>
          {ayah && <View style={{ borderWidth: 1, borderRadius: 9, padding: 16, marginBottom: 16, borderColor: c.dark ? '#354238' : '#EDF0E7', backgroundColor: c.dark ? '#202B23' : '#F4F5EF' }}>
            <Text style={{ fontFamily: 'QuranBody', fontSize: 10, fontWeight: '700', color: c.dark ? '#BDCFAA' : '#73836A' }}>{verseKey}</Text>
            <QuranText ayahs={[{ numberInSurah: Number(verseKey.split(':')[1]), text: ayah.text }]} colored={false} dark={c.dark} style={{ marginVertical: 10 }} />
            <Text selectable style={body}>{ayah.translation}</Text>
          </View>}
          <View style={{ borderWidth: 1, borderRadius: 9, padding: 16, borderColor: c.line, backgroundColor: c.panel }}>
            <View style={{ paddingBottom: 13, marginBottom: 12, borderBottomWidth: 1, borderBottomColor: c.line }}>
              <Text style={{ fontFamily: 'QuranBody', fontSize: 10, letterSpacing: 1.1, color: c.muted }}>DETAILED EXPLANATION</Text>
              <Text style={{ fontFamily: 'QuranHeading', color: c.dark ? '#E3ECE0' : '#405744', fontSize: 16, fontWeight: '700', marginTop: 4 }}>Ibn Kathir <Text style={{ fontFamily: 'QuranBody', fontSize: 12, color: c.muted, fontWeight: '400' }}>(abridged English)</Text></Text>
            </View>
            <Text style={{ ...body, fontSize: 12, lineHeight: 21, padding: 12, borderLeftWidth: 3, borderLeftColor: c.dark ? '#8DA77D' : '#BDC9A5', backgroundColor: c.dark ? '#222D25' : '#F7F8F4', marginBottom: 18 }}>Ibn Kathir’s published commentary sometimes explains connected ayahs together. This is the source passage indexed to {verseKey} by Quran.com.</Text>
            {loading ? <ActivityIndicator accessibilityLabel="Loading verified Ibn Kathir commentary" color={c.accent} style={{ marginVertical: 24 }} /> : error ? <View accessibilityLiveRegion="polite"><Text style={body}>{error}</Text><Pressable accessibilityRole="button" accessibilityLabel="Retry Tafsir" onPress={onRetry} style={{minHeight:48,justifyContent:'center'}}><Text style={{...body,color:c.accent,fontWeight:'700'}}>Try again</Text></Pressable></View> : text.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <Text key={index} selectable style={{ ...body, marginBottom: 16 }}>{paragraph.trim()}</Text>)}
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(`https://quran.com/${verseKey.replace(':', '/')}/tafsirs/en-tafisr-ibn-kathir`)} style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 14, marginTop: 5, minHeight: 44 }}>
              <Text style={{ fontFamily: 'QuranBody', fontSize: 12, lineHeight: 21, color: c.accent }}>Source: Quran.com · Tafsir Ibn Kathir (abridged) ↗</Text>
            </Pressable>
          </View>
        </ScrollView>
        <BackToTop visible={pageScroll.showTop} onPress={pageScroll.top} />
      </SafeAreaView>
    </SafeAreaProvider>
  </Modal>;
}
