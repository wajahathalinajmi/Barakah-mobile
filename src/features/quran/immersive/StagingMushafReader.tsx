import React,{useEffect,useRef,useState,type ComponentRef} from 'react';
import {AppState,Pressable,ScrollView,Text,View,useWindowDimensions} from 'react-native';
import {useRouter} from 'expo-router';
import {useFonts} from 'expo-font';
import {captureRef,releaseCapture} from 'react-native-view-shot';
import {Screen} from '@/components/ui';
import {useApp} from '@/state/AppProvider';
import {useReducedMotion} from '@/components/ScrollTools';
import {QuranText} from '../QuranText';
import {quranJson,type QuranAyah} from '@/services/quranResources';
import {MushafCurlSurface} from './MushafCurlSurface';
import {stagingCurlEnabled} from './stagingCurl';
import {curlTarget} from './curlPolicy';
export default function StagingMushafReader(){const {session,loading}=useApp();if(!stagingCurlEnabled()||!session||loading)return <Screen><Text>Sign in to Barakah staging to open the reader.</Text></Screen>;return <Reader key={session.user.id}/>;}
function Reader(){
 const {state,updateState}=useApp(),router=useRouter(),reduced=useReducedMotion(),screen=useWindowDimensions();
 const dark=state.appearance==='dark';
 const [fonts]=useFonts({QuranArabic:require('../../../../assets/fonts/NotoNaskhArabic.ttf')});
 const [page,setPage]=useState(state.quran.page||1),[script,setScript]=useState<'uthmani'|'tajweed'>(state.quran.mushafScript||'uthmani');
 const [frame,setFrame]=useState<{key:string;current:QuranAyah[];next:QuranAyah[];previous:QuranAyah[]}|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[layout,setLayout]=useState<Record<string,number>>({}),[captures,setCaptures]=useState<{key:string;front:string;next:string;previous:string}|null>(null),[failed,setFailed]=useState(false),[active,setActive]=useState(true),[scrolled,setScrolled]=useState(false);
 const refs=[useRef<ComponentRef<typeof View>>(null),useRef<ComponentRef<typeof View>>(null),useRef<ComponentRef<typeof View>>(null)];
 const width=screen.width-32,height=Math.max(240,screen.height-240),key=JSON.stringify([page,script,dark,width,height,retry,fonts]);
 const paper=dark?'#1B2920':'#FAF8F2',ink=dark?'#F3F1E9':'#292E29';
 useEffect(()=>{const sub=AppState.addEventListener('change',v=>setActive(v==='active'));return()=>sub.remove();},[]);
 useEffect(()=>{const abort=new AbortController();setFrame(null);setError('');setFailed(false);setLayout({});setScrolled(false);
 const load=async(n:number)=>{const value=await quranJson<{number:number;ayahs:QuranAyah[]}>(`https://api.alquran.cloud/v1/page/${n}/${script==='tajweed'?'quran-tajweed':'quran-uthmani'}`,abort.signal);if(value.number!==n||!value.ayahs.length||value.ayahs.some(a=>a.page!==n||!a.surah?.number||!a.numberInSurah||!a.text))throw Error('The source did not return matching page metadata.');return value.ayahs;};
 void(async()=>{try{const current=await load(page);if(!abort.signal.aborted)setFrame({key,current,next:[],previous:[]});const [next,previous]=await Promise.all([page<604?load(page+1).catch(()=>[]):Promise.resolve([]),page>1?load(page-1).catch(()=>[]):Promise.resolve([])]);if(!abort.signal.aborted)setFrame({key,current,next,previous});}catch(e){if(!abort.signal.aborted)setError(e instanceof Error?e.message:'Page unavailable');}})();return()=>abort.abort();},[key]);
 useEffect(()=>{setCaptures(null);if(!frame||frame.key!==key||!fonts||reduced||failed||!active||!['current','next','previous'].every(n=>layout[n]>100))return;
 let live=true;const files=new Set<string>();const timer=setTimeout(()=>{void(async()=>{try{const uris:string[]=[];for(const ref of refs){const uri=await captureRef(ref,{format:'png',result:'tmpfile',width:Math.round(width*screen.scale),height:Math.round(height*screen.scale)});if(!live){releaseCapture(uri);return;}files.add(uri);uris.push(uri);}if(live)setCaptures({key,front:uris[0],next:uris[1],previous:uris[2]});}catch{if(live)setFailed(true);}})();},200);return()=>{live=false;clearTimeout(timer);for(const uri of files)releaseCapture(uri);};},[frame,key,fonts,reduced,failed,active,layout]);
 useEffect(()=>{if(!frame||frame.key!==key)return;const first=frame.current[0];updateState(d=>{d.quran.page=page;d.quran.mode='mushaf';d.quran.lastSurah=first.surah!.number;d.quran.progress={surahId:first.surah!.number,surahName:first.surah!.englishName,ayah:first.numberInSurah};});},[frame?.key]);
 const move=(delta:1|-1)=>{const target=curlTarget(page,delta);if(target===null||!frame||frame.key!==key)return;const ayahs=delta===1?frame.next:frame.previous;if(!ayahs.length){setPage(target);return;}const first=ayahs[0];updateState(d=>{d.quran.page=target;d.quran.mode='mushaf';d.quran.lastSurah=first.surah!.number;d.quran.progress={surahId:first.surah!.number,surahName:first.surah!.englishName,ayah:first.numberInSurah};});setPage(target);};
 const button=(label:string,action:()=>void,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} onPress={action} style={{padding:12,minHeight:48,opacity:disabled?0.4:1}}><Text style={{color:ink}}>{label}</Text></Pressable>;
 return <Screen scroll={false}><View style={{flex:1,backgroundColor:paper}}><View style={{flexDirection:'row',justifyContent:'space-between'}}>{button('Close',()=>router.back())}{button(script==='uthmani'?'Uthmani':'Tajweed',()=>{const next=script==='uthmani'?'tajweed':'uthmani';setScript(next);updateState(d=>{d.quran.mushafScript=next;});})}</View><Text style={{color:ink,textAlign:'center'}}>Page {page} of 604 · Juz {[...new Set(frame?.current.map(a=>a.juz))].join(', ')}{frame?.current[0]?.surah?' · '+frame.current[0].surah.englishName:''}</Text><Text style={{color:ink,textAlign:'center',fontSize:12}}>At top: swipe right for next, left for previous. Scroll to read longer pages.</Text>
 {!!error&&<View><Text style={{color:ink}}>{error}</Text>{button('Retry',()=>setRetry(v=>v+1))}</View>}
 <View style={{width,height,marginHorizontal:16,marginTop:8,overflow:'hidden'}}><MushafCurlSurface key={key} front={captures?.key===key?captures.front:''} next={captures?.key===key?captures.next:''} previous={captures?.key===key?captures.previous:''} width={width} height={height} dark={dark} canNext={!scrolled&&active&&!reduced&&!failed&&page<604&&!!frame?.next.length} canPrevious={!scrolled&&active&&!reduced&&!failed&&page>1&&!!frame?.previous.length} onTurn={move} onError={()=>setFailed(true)}>{frame&&frame.key===key&&fonts?(['next','previous','current'] as const).map(name=>{const index=name==='current'?0:name==='next'?1:2;const ayahs=frame[name].length?frame[name]:frame.current;return <View key={key+name} ref={refs[index]} collapsable={false} importantForAccessibility={name==='current'?'auto':'no-hide-descendants'} pointerEvents={name==='current'?'auto':'none'} style={{position:'absolute',inset:0,backgroundColor:paper}}><ScrollView onScroll={name==='current'?e=>setScrolled(e.nativeEvent.contentOffset.y>2):undefined} scrollEventThrottle={100}><View style={{padding:16}} onLayout={e=>{const h=e.nativeEvent.layout.height;setLayout(old=>old[name]===h?old:{...old,[name]:h});}}><QuranText ayahs={ayahs} colored={script==='tajweed'} dark={dark} mushaf scale={typeof state.quran.readerScale==='number'?state.quran.readerScale:1}/></View></ScrollView></View>;}):<Text style={{color:ink,padding:20}}>Loading verified source page…</Text>}
 </MushafCurlSurface>
 </View><View style={{flexDirection:'row',justifyContent:'space-between'}}>{button('Previous',()=>move(-1),page===1||!frame)}{button('Next',()=>move(1),page===604||!frame)}</View>{(failed||reduced)&&<Text style={{color:ink,textAlign:'center'}}>Use Previous / Next to turn pages.</Text>}</View></Screen>;
}
