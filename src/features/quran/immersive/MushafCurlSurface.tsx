import Animated from 'react-native-reanimated';
import React,{useEffect,useMemo,useContext,createContext} from 'react';
import {View,ScrollView,type ScrollViewProps} from 'react-native';
import {Canvas,Fill,Shader,ImageShader,Skia,useImage} from '@shopify/react-native-skia';
import {Gesture,GestureDetector,GestureHandlerRootView} from 'react-native-gesture-handler';
import {cancelAnimation,runOnJS,useDerivedValue,useSharedValue,withSpring,useAnimatedStyle} from 'react-native-reanimated';
import {curlShader} from './curlShader';
import {curlConfig,shouldCommit} from './curlConfig';
import {approvedCurl} from './approvedCurl';
type Props={children:React.ReactNode;front:string;next:string;previous:string;width:number;height:number;dark:boolean;canNext:boolean;canPrevious:boolean;onTurn:(direction:1|-1)=>void;onError:()=>void;onControls?:()=>void};
const source=curlShader.replace('uniform shader nextPage;','uniform shader nextPage;\nuniform shader previousPage;\nuniform float reversePage;').replace('nextPage.eval(xy)','mix(nextPage.eval(xy),previousPage.eval(xy),reversePage)');
const CurlPanContext=createContext<ReturnType<typeof Gesture.Pan>|null>(null);
export function CurlPageScrollView(props:ScrollViewProps){
 const pan=useContext(CurlPanContext);
 const native=useMemo(()=>pan?Gesture.Native().requireExternalGestureToFail(pan):Gesture.Native(),[pan]);
 return <GestureDetector gesture={native}><ScrollView {...props}/></GestureDetector>;
}
export function MushafCurlSurface(p:Props){
 const {width,height,dark,canNext,canPrevious,onTurn}=p;
 const onControls=p.onControls??(()=>{});
 const front=useImage(p.front||null),next=useImage(p.next||null),previous=useImage(p.previous||null);
 const effect=useMemo(()=>{try{const result=Skia.RuntimeEffect.Make(source);console.info('[Mushaf reader] shader compiled:',!!result);return result;}catch(e){console.error('[Mushaf reader] compile error',String(e));return null;}},[]);
 const progress=useSharedValue(0),direction=useSharedValue<1|-1>(1),start=useSharedValue(0),done=useSharedValue(false);
 useEffect(()=>{if(!effect)p.onError();return()=>cancelAnimation(progress);},[effect]);
 const uniforms=useDerivedValue(()=>({size:[width,height],progress:progress.value,direction:direction.value,reversePage:direction.value<0?1:0,touchY:height*approvedCurl.touchY,radiusStart:approvedCurl.radius,radiusEnd:approvedCurl.radius,cornerTilt:0,angleOverride:approvedCurl.angle-Math.PI/2,useAngleOverride:1,backsideOpacity:.2,shadowStrength:.22,edgeFeather:1,paper:dark?[.106,.161,.125,1]:[.98,.973,.949,1]}));
 const canvasStyle=useAnimatedStyle(()=>({opacity:progress.value>0?1:0}));
 const gesture=Gesture.Pan().enabled(!!effect&&!!front&&!!next&&!!previous&&(canNext||canPrevious)).maxPointers(1).activeOffsetX([-8,8]).failOffsetY([-16,16])
 .onStart(e=>{if(done.value)return;cancelAnimation(progress);start.value=progress.value;if(start.value===0)direction.value=e.translationX>=0?1:-1;})
 .onUpdate(e=>{if(done.value)return;if(direction.value===1&&!canNext||direction.value===-1&&!canPrevious)return;progress.value=Math.max(0,Math.min(curlConfig.releaseTravel,start.value+e.translationX*direction.value/width));})
 .onEnd(e=>{if(done.value)return;const allowed=direction.value===1?canNext:canPrevious;const accept=allowed&&shouldCommit(progress.value,e.velocityX*direction.value);progress.value=withSpring(accept?curlConfig.releaseTravel:0,{...curlConfig.spring,velocity:e.velocityX*direction.value/width},finished=>{if(finished&&accept&&!done.value){done.value=true;runOnJS(onTurn)(direction.value);}});})
 .onFinalize((_e,success)=>{if(!success&&!done.value)progress.value=withSpring(0,curlConfig.spring);});

 const longPress=Gesture.LongPress().minDuration(450).maxDistance(12).onStart(()=>{runOnJS(onControls)();});
 return <GestureHandlerRootView style={{width:width,height:height}}><GestureDetector gesture={Gesture.Simultaneous(gesture,longPress)}><View style={{width:width,height:height}}><CurlPanContext.Provider value={gesture}>{p.children}</CurlPanContext.Provider>{effect&&front&&next&&previous&&<Animated.View pointerEvents="none" style={[{position:'absolute',inset:0},canvasStyle]}><Canvas style={{width:width,height:height}}><Fill><Shader source={effect} uniforms={uniforms}><ImageShader image={front} fit="fill" rect={{x:0,y:0,width:width,height:height}}/><ImageShader image={next} fit="fill" rect={{x:0,y:0,width:width,height:height}}/><ImageShader image={previous} fit="fill" rect={{x:0,y:0,width:width,height:height}}/></Shader></Fill></Canvas></Animated.View>}</View></GestureDetector></GestureHandlerRootView>;
}
