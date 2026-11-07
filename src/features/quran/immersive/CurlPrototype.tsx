import React,{useEffect,useRef,useState,type ComponentRef,type RefObject} from 'react';
import {Platform,View,type ViewStyle} from 'react-native';
import {requireNativeView} from 'expo';
import {captureRef,releaseCapture} from 'react-native-view-shot';
import {capturePair} from './capturePair';
import {ShaderCurlSurface} from './ShaderCurlSurface';
type Diagnostic={ready?:boolean;error?:string;textureBytes?:number};
/** Staging-only overlay. Transparent at rest; live semantic native text stays underneath. */
export function CurlPrototype({enabled,current,adjacent,identity,width,height,dark,reducedMotion,direction,geometry='cylinder',onTurn,onDiagnostic,onReadinessChange}: {
 enabled:boolean;current:RefObject<ComponentRef<typeof View>|null>;adjacent:RefObject<ComponentRef<typeof View>|null>;identity:string;width:number;height:number;dark:boolean;reducedMotion:boolean;direction:1|-1;geometry?:'corner'|'cylinder'|'shader';onTurn:()=>void;onDiagnostic:(data:Diagnostic)=>void;onReadinessChange?:(ready:boolean)=>void;
}){
 const [captures,setCaptures]=useState<{key:string;front:string;next:string}|null>(null);
 const [Native,setNative]=useState<ReturnType<typeof requireNativeView<any>>|null>(null);
 const [shaderFailed,setShaderFailed]=useState(false);
 const signature=identity+':'+geometry+':'+direction;
 const live=useRef({signature,onTurn,onDiagnostic,onReadinessChange});live.current={signature,onTurn,onDiagnostic,onReadinessChange};
 const activeJob=useRef<ReturnType<typeof capturePair>|null>(null);
 const ready=useRef(false);
 useEffect(()=>{if(!enabled||reducedMotion||Platform.OS!=='android')return;try{setNative(()=>requireNativeView<any>('BarakahCurlPrototype'));}catch{live.current.onDiagnostic({error:'Prototype module unavailable; live page retained'});}},[enabled,reducedMotion,geometry]);
 useEffect(()=>{
  ready.current=false;live.current.onReadinessChange?.(false);setCaptures(null);
  if(!enabled||reducedMotion||width<=0||height<=0||!current.current||!adjacent.current)return;
  const job=capturePair(()=>captureRef(current,{format:'png',result:'tmpfile'}),()=>captureRef(adjacent,{format:'png',result:'tmpfile'}),releaseCapture);
  activeJob.current=job;
  void job.promise.then(pair=>{if(pair&&job.isActive()&&live.current.signature===signature)setCaptures({key:identity,...pair});}).catch(()=>{if(live.current.signature===signature)live.current.onDiagnostic({error:'Capture failed; live page retained'});});
  return()=>{job.cancel();if(activeJob.current===job)activeJob.current=null;ready.current=false;};
 },[enabled,reducedMotion,identity,width,height,geometry,direction]);
  if(!enabled||reducedMotion||captures?.key!==identity)return null;
 if(geometry==='shader'&&!shaderFailed)return <ShaderCurlSurface key={signature} frontUri={captures.front} nextUri={captures.next} width={width} height={height} dark={dark} direction={direction}
 onTurn={()=>{if(ready.current&&live.current.signature===signature){ready.current=false;live.current.onTurn();}}}
 onReady={value=>{if(live.current.signature===signature){ready.current=value;live.current.onReadinessChange?.(value);}}}
 onError={error=>{setShaderFailed(true);live.current.onDiagnostic({error});}}/>;
 if(!Native)return null;
 return <Native key={identity+geometry+direction} style={{width,height} as ViewStyle} frontUri={captures.front} adjacentUri={captures.next} paper={dark?'#1B2920':'#FAF8F2'} direction={direction} geometry={geometry==='shader'?'cylinder':geometry} reducedMotion={reducedMotion}
 onTurn={()=>{if(ready.current&&live.current.signature===signature){ready.current=false;live.current.onReadinessChange?.(false);live.current.onTurn();}}}
 onDiagnostic={(event:Diagnostic|{nativeEvent:Diagnostic})=>{if(live.current.signature!==signature)return;const data='nativeEvent' in event?event.nativeEvent:event;if(data.error){activeJob.current?.cancel();setCaptures(null);}ready.current=data.ready===true;live.current.onReadinessChange?.(ready.current);live.current.onDiagnostic(data);}}/>;
}


