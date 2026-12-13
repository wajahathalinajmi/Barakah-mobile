import 'react-native-gesture-handler';
import React from 'react';
import Constants from 'expo-constants';
import { useFonts } from 'expo-font';
import { ActivityIndicator, Alert, Platform, Pressable, Text, View } from 'react-native';
import { useReducedMotion } from '@/components/ScrollTools';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '@/state/AppProvider';
import { useColors } from '@/components/ui';
import { sanctuaryFonts, useSanctuaryTheme } from '@/features/sanctuary/material';

function isGate01EmulatorBuild() {
  return Platform.OS === 'android' && process.env.EXPO_PUBLIC_GATE01_EMULATOR === '1'
    && Constants.expoConfig?.android?.package === 'com.barakah.spiritualtracker.gate01emu';
}

export function AppShell() {
  const reduceMotion=useReducedMotion(); const c = useColors(); const { session, loading, syncError, signOut } = useApp();
  const sanctuary = useSanctuaryTheme();
  return <View style={{flex:1}}>
    <StatusBar style={c.dark ? 'light' : 'dark'} />
    <View style={{flex:1}} importantForAccessibility={session&&loading?'no-hide-descendants':'auto'}><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: sanctuary.background }, animation: reduceMotion?'none':'fade_from_bottom' }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!session} redirectTo="/(tabs)"><Stack.Screen name="(auth)" options={{ animation: 'none' }} /></Stack.Protected>
      <Stack.Protected guard={!!session} redirectTo="/(auth)/sign-in"><Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
      <Stack.Screen name="habits" /></Stack.Protected>
      <Stack.Screen name="reset-password" options={{ presentation: 'modal' }} />
    </Stack></View>
    {!!session && loading && <View accessibilityViewIsModal accessibilityLiveRegion="polite" style={{position:'absolute',inset:0,backgroundColor:c.background,alignItems:'center',justifyContent:'center',padding:24}}><ActivityIndicator color={c.dark?'#A0B89A':'#405B48'}/><Text style={{color:c.dark?'#DDE5DB':'#2F4137',fontFamily:'AppBody',marginTop:12}}>{syncError||'Restoring your saved space…'}</Text>{!!syncError&&<Pressable accessibilityRole="button" accessibilityLabel="Sign out without clearing saved data" onPress={()=>void signOut().catch(()=>Alert.alert('Could not sign out','Please try again. Your app data has not been cleared.'))} style={{minHeight:48,justifyContent:'center',marginTop:16}}><Text style={{color:c.dark?'#DDE5DB':'#2F4137'}}>Sign out · keep saved data</Text></Pressable>}</View>}
  </View>;
}

function FontGate() {
  const [fontsReady,fontError]=useFonts({AppBody:require('../assets/fonts/DMSans.ttf'),AppHeading:require('../assets/fonts/Manrope.ttf'),...sanctuaryFonts});
  const theme = useSanctuaryTheme();
  if(!fontsReady&&!fontError)return <View style={{flex:1,backgroundColor:theme.background,justifyContent:'center'}}><ActivityIndicator accessibilityLabel="Preparing Barakah" color={theme.gold}/></View>;
  if (isGate01EmulatorBuild()) {
    const { SanctuaryPreview } = require('@/features/sanctuary/SanctuaryPreview') as typeof import('@/features/sanctuary/SanctuaryPreview');
    return <SanctuaryPreview initialPaper="light" showControls />;
  }
  return <AppShell />;
}

export default function RootLayout() {
  return <SafeAreaProvider><AppProvider><FontGate /></AppProvider></SafeAreaProvider>;
}
