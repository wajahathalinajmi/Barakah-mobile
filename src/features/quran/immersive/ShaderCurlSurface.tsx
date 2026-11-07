import React, {useEffect, useMemo} from 'react';
import {View} from 'react-native';
import {Canvas, Fill, Shader, ImageShader, Skia, useImage} from '@shopify/react-native-skia';
import {Gesture, GestureDetector, GestureHandlerRootView} from 'react-native-gesture-handler';
import {cancelAnimation, runOnJS, useDerivedValue, useSharedValue, withSpring} from 'react-native-reanimated';
import {curlConfig, shouldCommit} from './curlConfig';
import {curlShader} from './curlShader';
import {CurlDebugOverlay} from './CurlDebugOverlay';

type Props = {frontUri:string; nextUri:string; width:number; height:number; dark:boolean;
 direction:1|-1; onTurn:()=>void; onReady:(ready:boolean)=>void; onError:(message:string)=>void};
/** Captures are prepared before mounting. Animation and input updates stay on the UI thread. */
export function ShaderCurlSurface({frontUri,nextUri,width,height,dark,direction,onTurn,onReady,onError}:Props){
 const front=useImage(frontUri), next=useImage(nextUri);
 const effect=useMemo(()=>{try{const compiled=Skia.RuntimeEffect.Make(curlShader);if(compiled)console.info('[Mushaf curl] shader compiled: yes');if(!compiled)console.error('[Mushaf curl] RuntimeEffect.Make returned null; cylinder fallback selected');return compiled;}catch(error){console.error('[Mushaf curl] Shader compilation failed',error);return null;}},[]);
 const progress=useSharedValue(0), touchY=useSharedValue(height/2), start=useSharedValue(0), committed=useSharedValue(false);
 useEffect(()=>{onReady(Boolean(front&&next&&effect));if(!effect)onError('Curl shader compilation failed; cylinder fallback selected');return()=>{cancelAnimation(progress);onReady(false);};},[front,next,effect]);
 const uniforms=useDerivedValue(()=>({size:[width,height],progress:progress.value,touchY:touchY.value,direction,
  radiusStart:curlConfig.radiusStart,radiusEnd:curlConfig.radiusEnd,cornerTilt:curlConfig.cornerTilt,angleOverride:0,useAngleOverride:0,
  backsideOpacity:curlConfig.backsideOpacity,shadowStrength:curlConfig.shadowStrength,edgeFeather:curlConfig.edgeFeather,
  paper:dark?[0.106,0.161,0.125,1]:[0.98,0.973,0.949,1]}));
 const gesture=Gesture.Pan().maxPointers(1).minDistance(3)
  .onBegin(e=>{if(committed.value)return;cancelAnimation(progress);start.value=progress.value;touchY.value=e.y;})
  .onUpdate(e=>{if(committed.value)return;progress.value=Math.max(0,Math.min(curlConfig.releaseTravel,start.value+e.translationX*direction/width));touchY.value=Math.max(0,Math.min(height,e.y));})
  .onEnd(e=>{if(committed.value)return;const accept=shouldCommit(progress.value,e.velocityX*direction);
    progress.value=withSpring(accept?curlConfig.releaseTravel:0,{...curlConfig.spring,velocity:e.velocityX*direction/width},(finished?:boolean)=>{if(finished&&accept&&!committed.value){committed.value=true;runOnJS(onTurn)();}});})
  .onFinalize((_e,success)=>{if(!success&&!committed.value)progress.value=withSpring(0,curlConfig.spring);});
 if(!effect||!front||!next)return null;
 return <GestureHandlerRootView style={{width,height}}><GestureDetector gesture={gesture}><View style={{width,height}} collapsable={false}>
  <Canvas style={{width,height}}><Fill><Shader source={effect} uniforms={uniforms}>
   <ImageShader image={front} fit="fill" rect={{x:0,y:0,width,height}}/>
   <ImageShader image={next} fit="fill" rect={{x:0,y:0,width,height}}/>
  </Shader></Fill></Canvas>{__DEV__&&<CurlDebugOverlay compiled={!!effect} progress={progress} textures={[front,next].map(image=>({width:image.width(),height:image.height()}))}/>}
 </View></GestureDetector></GestureHandlerRootView>;
}







