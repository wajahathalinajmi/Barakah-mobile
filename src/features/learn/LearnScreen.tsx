import { PracticeLearnEntry } from '../practice/PracticeLearnEntry';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, View } from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useFonts } from 'expo-font';
import { Screen } from '@/components/ui';
import { BackToTop, usePageScroll } from '@/components/ScrollTools';
import { Action, Copy, Heading, useLearnColors } from './LearnUI';
import { LearnHub, HadithSection } from './LearnHub';
import { DhikrScreen } from './DhikrScreen';
import { DuaSection, type DuaNavigation } from './DuaSection';
import { NotesSection } from './NotesSection';
import { LearnAudioProvider } from './LearnAudio';
type Section='hub'|'hadith'|'dhikr'|'dua'|'notes';
const titles={hub:['Learn & Remember','Explore prophetic guidance, remembrance, supplication, and personal reflection.'],hadith:['Hadith collections','Choose a collection to open its full book index on Sunnah.com.'],dhikr:['Dhikr','Follow the daily morning and evening adhkar, or explore supplications transmitted from the Prophets.'],dua:['Du’a','Explore the full Hisn al-Muslim collection with sourced Arabic, meaning, and transliteration.'],notes:['Notes','Private reflections saved with your Barakah account.']};
export default function LearnScreen(){
  const router = useRouter();
  const params=useLocalSearchParams<{section?:string;entry?:string;mode?:string;practice?:string}>();
  const [ignorePractice,setIgnorePractice]=useState(false);
  useEffect(()=>setIgnorePractice(false),[params.practice]);
  const c=useLearnColors();const [section,setSection]=useState<Section>('hub');const [contextMode,setContextMode]=useState<'morning'|'evening'>();const [navigation,setNavigation]=useState<DuaNavigation>({chapter:'',entry:''});const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null);
  const pageScroll=usePageScroll(scroll,`${section}-${navigation.chapter}-${navigation.entry}`);
  const [loaded,error]=useFonts({LearnBody:require('../../../assets/fonts/DMSans.ttf'),LearnHeading:require('../../../assets/fonts/Manrope.ttf'),LearnArabic:require('../../../assets/fonts/NotoNaskhArabic.ttf')});
  useEffect(()=>{if(params.section==='hadith'||params.section==='notes'||params.section==='dhikr'){setSection(params.section);setContextMode(params.section==='dhikr'&&(params.mode==='morning'||params.mode==='evening')?params.mode:undefined);}},[params.section,params.entry,params.mode]);
  const top=useCallback(()=>scroll.current?.scrollTo({y:0,animated:false}),[]);
  useEffect(()=>{top();},[section,navigation.chapter,navigation.entry,top]);
  const back=useCallback(()=>{if(section==='dua'&&navigation.entry)setNavigation(prev=>({...prev,entry:''}));else if(section==='dua'&&(navigation.chapter||navigation.query||navigation.savedOnly))setNavigation({chapter:'',entry:''});else setSection('hub');},[section,navigation]);
  useFocusEffect(useCallback(()=>{const listener=BackHandler.addEventListener('hardwareBackPress',()=>{if(section==='hub')return false;back();return true;});return()=>listener.remove();},[section,back]));
  if(!loaded&&!error)return <Screen><Copy>Loading your library…</Copy></Screen>;
  const practiceEntry = section === 'dhikr' && params.practice && !ignorePractice;
  if (section === 'dhikr' && !practiceEntry) {
    return <DhikrScreen key={params.entry} initialMode={contextMode} onLibrary={() => { setIgnorePractice(true); setSection('hub'); }} />;
  }
  return <Screen scroll={false}><ScrollView ref={scroll} onScroll={pageScroll.onScroll} scrollEventThrottle={100} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingHorizontal:18,paddingBottom:72}}>
    <View style={{height:54,borderBottomWidth:1,borderColor:c.line,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Copy numberOfLines={1} style={{flex:1,fontSize:8,letterSpacing:.8,fontWeight:'700',color:c.muted}}>YOUR SPACE  /  LEARN & REMEMBER</Copy><Copy style={{fontSize:10,color:c.muted}}>{new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</Copy><Action label="⌂" accessibilityLabel="Go to Home" onPress={()=>router.navigate('/(tabs)')}/></View>
    <View style={{paddingTop:27}}>{section!=='hub'&&<View style={{marginBottom:11}}><Action label="← Learn & Remember" onPress={()=>{setNavigation({chapter:'',entry:''});setSection('hub');}}/></View>}<Heading title={titles[section][0]} subtitle={titles[section][1]} hub={section==='hub'}/>
    <LearnAudioProvider key={`${section}-${navigation.chapter}-${navigation.entry}`}>
      {section==='hub'?<LearnHub onSelect={value=>{setIgnorePractice(true);setContextMode(undefined);setSection(value);}}/>:section==='hadith'?<HadithSection/>:section==='dhikr'?<PracticeLearnEntry reference={params.practice} fallbackMode={contextMode} entry={params.entry} onNavigate={()=>{}}/>:section==='dua'?<DuaSection navigation={navigation} onNavigate={setNavigation}/>:<NotesSection onEdit={top}/>}
    </LearnAudioProvider></View>
  </ScrollView><BackToTop visible={pageScroll.showTop} onPress={pageScroll.top}/></Screen>;
}




