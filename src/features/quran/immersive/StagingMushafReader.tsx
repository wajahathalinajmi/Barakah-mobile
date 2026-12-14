import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {Stack} from 'expo-router';
import {ReaderControls} from './ReaderControls';
import {useImmersiveReader} from './useImmersiveReader';
import React,{useEffect,useRef,useState,type ComponentRef} from 'react';
import {AppState,Pressable,ScrollView,Text,View,useWindowDimensions} from 'react-native';
import {useRouter} from 'expo-router';
import {useFonts} from 'expo-font';
import {sanctuaryFonts, sanctuaryTokens} from '@/theme/sanctuaryTokens';
import {captureRef,releaseCapture} from 'react-native-view-shot';
import {Screen} from '@/components/ui';
import {useApp} from '@/state/AppProvider';
import {useReducedMotion} from '@/components/ScrollTools';
import {QuranText} from '../QuranText';
import {quranJson,type QuranAyah} from '@/services/quranResources';
import {MushafCurlSurface,CurlPageScrollView} from './MushafCurlSurface';
import {stagingCurlEnabled} from './stagingCurl';
import {curlTarget} from './curlPolicy';
export default function StagingMushafReader(){const {session,loading}=useApp();if(!stagingCurlEnabled()||!session||loading)return <Screen><Text>Sign in to Barakah staging to open the reader.</Text></Screen>;return <Reader key={session.user.id}/>;}
function Reader(){
 useImmersiveReader();
 const insets=useSafeAreaInsets();
 const pageTop=Math.max(16,insets.top),pageBottom=Math.max(16,insets.bottom);
 const [controls,setControls]=useState(false);
 const {state,updateState}=useApp(),router=useRouter(),reduced=useReducedMotion(),screen=useWindowDimensions();
 const textScale=typeof state.quran.readerScale==='number'?Math.max(1,Math.min(1.4,state.quran.readerScale)):1;
 const dark=state.appearance==='dark';
 const [fonts]=useFonts(sanctuaryFonts);
 const [page,setPage]=useState(state.quran.page||1),[script,setScript]=useState<'uthmani'|'tajweed'>(state.quran.mushafScript||'uthmani');
 const [frame,setFrame]=useState<{key:string;current:QuranAyah[];next:QuranAyah[];previous:QuranAyah[]}|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[layout,setLayout]=useState<Record<string,number>>({}),[captures,setCaptures]=useState<{key:string;front:string;next:string;previous:string}|null>(null),[failed,setFailed]=useState(false),[active,setActive]=useState(true),[scrolling,setScrolling]=useState(false),[scrollEpoch,setScrollEpoch]=useState(0);
 const pageCache=useRef(new Map<string,QuranAyah[]>());
 const refs=[useRef<ComponentRef<typeof View>>(null),useRef<ComponentRef<typeof View>>(null),useRef<ComponentRef<typeof View>>(null)];
 const width=screen.width,height=screen.height,key=JSON.stringify([page,script,dark,width,height,pageTop,pageBottom,retry,fonts,textScale]);
 const { bgBase: paper, inkPrimary: ink } = dark ? sanctuaryTokens.dark : sanctuaryTokens.light;
 useEffect(()=>{const sub=AppState.addEventListener('change',v=>setActive(v==='active'));return()=>sub.remove();},[]);
 useEffect(()=>{const abort=new AbortController();setFrame(null);setError('');setFailed(false);setLayout({});setScrolling(false);
 const load=async(n:number)=>{const cacheKey=script+':'+n;const cached=pageCache.current.get(cacheKey);if(cached)return cached;const value=await quranJson<{number:number;ayahs:QuranAyah[]}>(`https://api.alquran.cloud/v1/page/${n}/${script==='tajweed'?'quran-tajweed':'quran-uthmani'}`,abort.signal);if(value.number!==n||!value.ayahs.length||value.ayahs.some(a=>a.page!==n||!a.surah?.number||!a.numberInSurah||!a.text))throw Error('The source did not return matching page metadata.');if(!abort.signal.aborted){pageCache.current.set(cacheKey,value.ayahs);while(pageCache.current.size>7)pageCache.current.delete(pageCache.current.keys().next().value!);}return value.ayahs;};
 void(async()=>{try{const current=await load(page);if(!abort.signal.aborted)setFrame({key,current,next:[],previous:[]});await Promise.all(([['next',page+1],['previous',page-1]] as const).map(async([side,n])=>{if(n<1||n>604)return;const rows=await load(n).catch(()=>[]);if(!abort.signal.aborted)setFrame(old=>old?.key===key?{...old,[side]:rows}:old);}));}catch(e){if(!abort.signal.aborted)setError(e instanceof Error?e.message:'Page unavailable');}})();return()=>abort.abort();},[key]);
 useEffect(()=>{setCaptures(null);if(!frame||frame.key!==key||!fonts||reduced||failed||!active||scrolling||!['current','next','previous'].every(n=>layout[n]>100))return;
 let live=true;const files=new Set<string>();const timer=setTimeout(()=>{void(async()=>{try{const uris:string[]=[];for(const ref of refs){const uri=await captureRef(ref,{format:'png',result:'tmpfile',width:Math.round(width*screen.scale),height:Math.round(height*screen.scale)});if(!live){releaseCapture(uri);return;}files.add(uri);uris.push(uri);}if(live)setCaptures({key,front:uris[0],next:uris[1],previous:uris[2]});}catch{if(live)setFailed(true);}})();},32);return()=>{live=false;clearTimeout(timer);for(const uri of files)releaseCapture(uri);};},[frame,key,fonts,reduced,failed,active,layout,scrolling,scrollEpoch]);
 useEffect(()=>{if(!frame||frame.key!==key)return;const first=frame.current[0];updateState(d=>{d.quran.page=page;d.quran.mode='mushaf';d.quran.lastSurah=first.surah!.number;d.quran.progress={surahId:first.surah!.number,surahName:first.surah!.englishName,ayah:first.numberInSurah};});},[frame?.key]);
 const move=(delta:1|-1)=>{const target=curlTarget(page,delta);if(target===null||!frame||frame.key!==key)return;const ayahs=delta===1?frame.next:frame.previous;if(!ayahs.length){setPage(target);return;}const first=ayahs[0];updateState(d=>{d.quran.page=target;d.quran.mode='mushaf';d.quran.lastSurah=first.surah!.number;d.quran.progress={surahId:first.surah!.number,surahName:first.surah!.englishName,ayah:first.numberInSurah};});setPage(target);};
 const button=(label:string,action:()=>void,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} onPress={action} style={{padding:12,minHeight:48,opacity:disabled?0.4:1}}><Text style={{color:ink}}>{label}</Text></Pressable>;
 return <View style={{flex:1,backgroundColor:paper}}><Stack.Screen options={{headerShown:false,gestureEnabled:false}}/><StatusBar hidden/>
 <View style={{width,height,overflow:'hidden'}}><MushafCurlSurface key={key} front={captures?.key===key?captures.front:''} next={captures?.key===key?captures.next:''} previous={captures?.key===key?captures.previous:''} width={width} height={height} dark={dark} canNext={!controls&&active&&page<604&&!!frame} canPrevious={!controls&&active&&page>1&&!!frame} animate={!reduced&&!failed} onTurn={move} onControls={()=>setControls(true)} onError={()=>setFailed(true)}>{frame&&frame.key===key&&fonts?(['next','previous','current'] as const).map(name=>{const index=name==='current'?0:name==='next'?1:2;const ayahs=frame[name].length?frame[name]:frame.current;const PageContent=name==='current'&&textScale>1?CurlPageScrollView:View;return <View key={key+name} ref={refs[index]} collapsable={false} importantForAccessibility={name==='current'?'auto':'no-hide-descendants'} pointerEvents={name==='current'&&textScale>1?'auto':'none'} style={{position:'absolute',inset:0,backgroundColor:paper}}><PageContent {...(name==='current'&&textScale>1?{onScrollBeginDrag:()=>setScrolling(true),onScrollEndDrag:()=>{setScrolling(false);setScrollEpoch(v=>v+1);},onMomentumScrollBegin:()=>setScrolling(true),onMomentumScrollEnd:()=>{setScrolling(false);setScrollEpoch(v=>v+1);}}:{})} style={{flex:1}}><View style={{paddingHorizontal:20,paddingTop:pageTop,paddingBottom:pageBottom}} onLayout={e=>{const h=e.nativeEvent.layout.height;setLayout(old=>old[name]===h?old:{...old,[name]:h});}}><QuranText ayahs={ayahs} colored={script==='tajweed'} dark={dark} mushaf justify fitHeight={textScale>1?0:Math.max(100,height-pageTop-pageBottom)} scale={textScale}/></View></PageContent></View>;}):<Text style={{color:ink,padding:20}}>Loading verified source page…</Text>}
 </MushafCurlSurface></View>
 {textScale===1&&layout.current>height&&<View style={{position:'absolute',top:24,left:20,right:20,backgroundColor:paper,padding:12}}><Text style={{color:ink}}>This page cannot fit at a comfortable text size. Open the standard reader to read all text.</Text>{button('Open standard reader',()=>router.back())}</View>}
 {!!error&&<View style={{position:'absolute',top:32,left:24,right:24,backgroundColor:paper,padding:12}}><Text style={{color:ink}}>{error}</Text>{button('Retry',()=>setRetry(v=>v+1))}{button('Open reader controls',()=>setControls(true))}</View>}
 <ReaderControls textScale={textScale} onTextScale={scale=>updateState(d=>{d.quran.readerScale=scale;})} visible={controls} page={page} dark={dark} script={script} previews={captures?.key===key?{[page]:captures.front,[page+1]:captures.next,[page-1]:captures.previous}:{}} onDismiss={()=>setControls(false)} onClose={()=>{setControls(false);router.back();}} onPage={target=>{if(target>=1&&target<=604)setPage(target);setControls(false);}} onScript={()=>{const next=script==='uthmani'?'tajweed':'uthmani';setScript(next);updateState(d=>{d.quran.mushafScript=next;});}}/>
 </View>;
}
