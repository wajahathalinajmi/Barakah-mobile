import React,{useEffect,useRef,useState,type ComponentRef} from 'react';
import {View,Text,Pressable,ScrollView,AppState} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import Constants from 'expo-constants';
import {useReducedMotion} from '@/components/ScrollTools';
import {QuranText} from '../QuranText';
import {quranJson,type QuranAyah} from '@/services/quranResources';
import {CurlPrototype} from './CurlPrototype';
import {curlTarget,textureIdentity} from './curlPolicy';
import {canPrepareFrame,promoteAdjacent,type PreviewFrame as Frame} from './previewState';

export default function CurlPrototypeHarness(){
 const allowed=Constants.expoConfig?.android?.package==='com.barakah.spiritualtracker.staging';
 const [page,setPage]=useState(1),[direction,setDirection]=useState<1|-1>(1),[dark,setDark]=useState(false),[colored,setColored]=useState(false);
 const [prepared,setPrepared]=useState(false),[ready,setReady]=useState(false),[geometry,setGeometry]=useState<'corner'|'cylinder'|'shader'>('cylinder'),[testTexture,setTestTexture]=useState(true),[motionOff,setMotionOff]=useState(false);
 const [size,setSize]=useState({width:0,height:0}),[frame,setFrame]=useState<Frame|null>(null),[error,setError]=useState(''),[status,setStatus]=useState('Live text');
 const [heights,setHeights]=useState<Record<string,number>>({});
 const current=useRef<ComponentRef<typeof View>>(null),adjacent=useRef<ComponentRef<typeof View>>(null);
 const systemReduced=useReducedMotion(),reduced=systemReduced||motionOff;
 const target=curlTarget(page,direction),identity=textureIdentity(page,colored?'tajweed':'uthmani',dark,size.width,size.height,1);
 const key=identity+':'+direction+':'+testTexture;
 useEffect(()=>{const sub=AppState.addEventListener('change',v=>{if(v!=='active'){setPrepared(false);setReady(false);setStatus('Live · interrupted turn cancelled');}});return()=>sub.remove();},[]);
 useEffect(()=>{
  setPrepared(false);setReady(false);setError('');
  if(!allowed)return;
  if(testTexture){setFrame({page,dark,colored,current:[],next:[],key});return;}
  const abort=new AbortController(),edition=colored?'quran-tajweed':'quran-uthmani';
  void Promise.all([page,target??page].map(n=>quranJson<{ayahs:QuranAyah[]}>(`https://api.alquran.cloud/v1/page/${n}/${edition}`,abort.signal))).then(([a,b])=>{
   if(abort.signal.aborted)return;
   if(!a.ayahs?.length||!b.ayahs?.length||a.ayahs.some(x=>x.page!==page)||b.ayahs.some(x=>x.page!==(target??page)))throw Error('Page metadata mismatch');
   setFrame({page,dark,colored,current:a.ayahs,next:b.ayahs,key});
  }).catch(()=>{if(!abort.signal.aborted)setError('Adjacent source unavailable; current live page retained.');});
  return()=>abort.abort();
 },[allowed,page,target,colored,dark,key,testTexture]);
 const advance=()=>{
  if(!frame||frame.key!==key||target===null)return;
  // Swap to the already-rendered adjacent content in the same React update.
  const nextKey=textureIdentity(target,colored?'tajweed':'uthmani',dark,size.width,size.height,1)+':'+direction+':'+testTexture;
  const promoted=promoteAdjacent(frame,target,nextKey,testTexture);if(!promoted)return;setFrame(promoted);setPrepared(false);setReady(false);setPage(target);setStatus('Live · turn complete');
 };
 if(!allowed)return <Text>Prototype unavailable in this build.</Text>;
 const shownDark=frame?.dark??dark,paper=shownDark?'#1B2920':'#FAF8F2',ink=shownDark?'#F3F1E9':'#292E29';
 const button=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={fn} style={{minHeight:48,padding:10,borderWidth:1,borderColor:'#82977B',borderRadius:8}}><Text style={{color:ink}}>{label}</Text></Pressable>;
 const surfaces=frame?[{next:true,id:frame.next[0]?.page??(testTexture?target:null),ayahs:frame.next},{next:false,id:frame.page,ayahs:frame.current}]:[];
 const surfaceKey=(s:typeof surfaces[number])=>`${testTexture?'test':'quran'}:${frame?.dark}:${frame?.colored}:${s.id??'empty'}:${size.width}:${size.height}`;
 const fits=(s:typeof surfaces[number])=>testTexture||(heights[surfaceKey(s)]>60&&heights[surfaceKey(s)]<=size.height-32);
 const canPrepare=canPrepareFrame(frame,key,target,reduced,surfaces.length===2&&fits(surfaces[1]),surfaces.length===2&&fits(surfaces[0]),testTexture);
 const content=(s:typeof surfaces[number])=>testTexture?<View style={{flex:1,justifyContent:'space-around',backgroundColor:paper}}>{['TOP LEFT → TOP RIGHT','ASYMMETRIC TEST SURFACE','1 2 3 4 5 6 7 8','BOTTOM LEFT → BOTTOM RIGHT'].map((t,i)=><Text key={t} style={{fontSize:20,color:['#B74848','#487A50','#526DB5','#AA7B38'][i],textAlign:i%2?'right':'left',padding:10}}>{t} · {s.id??'boundary'}</Text>)}</View>:<ScrollView><View onLayout={e=>{const h=e.nativeEvent.layout.height,k=surfaceKey(s);setHeights(v=>v[k]===h?v:Object.fromEntries([...Object.entries(v).filter(([a])=>surfaces.some(b=>surfaceKey(b)===a)),[k,h]]));if(heights[k]!==h){setPrepared(false);setReady(false);}}}><QuranText ayahs={s.ayahs} colored={frame?.colored??colored} dark={shownDark} mushaf/></View></ScrollView>;
 return <View style={{flex:1,paddingTop:40,paddingBottom:24,backgroundColor:paper}}><StatusBar style={shownDark?'light':'dark'}/><ScrollView style={{maxHeight:210}}><Text style={{color:ink}}>M1.1 · {geometry} · live page {frame?.page??'loading'} · {testTexture?'TEST SURFACE':frame?.colored?'Tajweed':'Uthmani'} · {reduced?'Reduced motion':ready?'Ready · drag inside the safe inset':status}</Text><Text style={{color:ink}}>{error}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
 {button('Prepare turn',()=>{if(!reduced&&target!==null&&canPrepare){setPrepared(true);setStatus('Preparing adjacent surface');}else setStatus(target===null?'Boundary · no adjacent page':'Live · wait for source/layout or use Previous/Next');})}
 {button('Cancel / live',()=>{setPrepared(false);setReady(false);setStatus('Live text');})}
 {button('Direction: '+(direction===1?'next':'previous'),()=>setDirection(direction===1?-1:1))}
 {button('Geometry: '+geometry,()=>{setPrepared(false);setGeometry(geometry==='shader'?'corner':geometry==='corner'?'cylinder':'shader');})}
 {button(testTexture?'Use Quran pages':'Use test texture',()=>setTestTexture(!testTexture))}
 {button('Toggle theme',()=>setDark(!dark))}{button('Toggle script',()=>setColored(!colored))}
 {button('Reduced motion: '+(motionOff?'on':'off'),()=>{setPrepared(false);setMotionOff(!motionOff);})}
 {button('Previous preview page',()=>{setPrepared(false);setPage(Math.max(1,page-1));},page<=1)}{button('Next preview page',()=>{setPrepared(false);setPage(Math.min(604,page+1));},page>=604)}{button('Last preview page',()=>{setPrepared(false);setPage(604);},page===604)}
 </View></ScrollView><View style={{flex:1,overflow:'hidden'}} onLayout={e=>setSize({width:e.nativeEvent.layout.width,height:e.nativeEvent.layout.height})}>{frame&&<>
 {surfaces.map(s=><View key={surfaceKey(s)} ref={s.next?adjacent:current} collapsable={false} importantForAccessibility={s.next?'no-hide-descendants':'auto'} style={{position:'absolute',inset:0,padding:16,backgroundColor:paper}}>{content(s)}</View>)}
 <View style={{position:'absolute',inset:0}} pointerEvents={prepared?'auto':'none'}><CurlPrototype enabled={prepared&&frame.key===key} current={current} adjacent={adjacent} identity={key} width={size.width} height={size.height} dark={shownDark} reducedMotion={reduced} direction={direction} geometry={geometry} onReadinessChange={setReady} onTurn={advance} onDiagnostic={v=>{if(v.error)setStatus(v.error);else if(v.ready)setStatus(`Two surfaces · ${v.textureBytes} bytes`);}}/></View></>}</View></View>;
}


