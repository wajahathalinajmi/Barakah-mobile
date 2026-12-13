import Animated from 'react-native-reanimated';
import React,{useEffect,useMemo,useContext,createContext} from 'react';
import {View,ScrollView,type ScrollViewProps} from 'react-native';
import {Canvas,Fill,Shader,ImageShader,Skia,useImage} from '@shopify/react-native-skia';
import {Gesture,GestureDetector,GestureHandlerRootView} from 'react-native-gesture-handler';
import {cancelAnimation,runOnJS,useDerivedValue,useSharedValue,withSpring,withTiming,Easing,useAnimatedStyle} from 'react-native-reanimated';
import {curlShader} from './curlShader';
import {curlConfig} from './curlConfig';
import {readerSwipeCommits,readerSpring,readerSwipeDirection} from './readerInteraction';
import {approvedCurl} from './approvedCurl';
type Props={children:React.ReactNode;animate?:boolean;front:string;next:string;previous:string;width:number;height:number;dark:boolean;canNext:boolean;canPrevious:boolean;onTurn:(direction:1|-1)=>void;onError:()=>void;onControls?:()=>void};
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
 const uniforms=useDerivedValue(()=>({size:[width,height],progress:progress.value,direction:direction.value,reversePage:direction.value<0?1:0,touchY:height*approvedCurl.touchY,radiusStart:.18,radiusEnd:.18,cornerTilt:0,angleOverride:0,useAngleOverride:1,backsideOpacity:.2,shadowStrength:.22,edgeFeather:1,paper:dark?[.106,.161,.125,1]:[.98,.973,.949,1]}));
 const ready=!!effect&&!!front&&!!next&&!!previous&&p.animate!==false;
 const canvasStyle=useAnimatedStyle(()=>({opacity:progress.value>0?1:0}));
 const gesture=Gesture.Pan().enabled(canNext||canPrevious).maxPointers(1).activeOffsetX([-6,6])
 .onStart(e=>{if(done.value)return;cancelAnimation(progress);start.value=progress.value;if(start.value===0)direction.value=readerSwipeDirection(e.translationX,e.velocityX);})
 .onUpdate(e=>{if(done.value)return;if(start.value===0)direction.value=readerSwipeDirection(e.translationX,e.velocityX);if(direction.value===1&&!canNext||direction.value===-1&&!canPrevious)return;progress.value=Math.max(0,Math.min(curlConfig.releaseTravel,start.value+e.translationX*direction.value/width));})
 .onEnd(e=>{if(done.value)return;direction.value=readerSwipeDirection(e.translationX,e.velocityX);const allowed=direction.value===1?canNext:canPrevious;const accept=allowed&&readerSwipeCommits(e.translationX*direction.value,e.translationY,e.velocityX*direction.value);if(accept&&!ready){done.value=true;runOnJS(onTurn)(direction.value);return;}if(accept){done.value=true;progress.value=withTiming(curlConfig.releaseTravel,{duration:420,easing:Easing.inOut(Easing.cubic)},finished=>{if(finished)runOnJS(onTurn)(direction.value);});}else{progress.value=withSpring(0,readerSpring);}})
 .onFinalize((_e,success)=>{if(!success&&!done.value)progress.value=withSpring(0,readerSpring);});

 const longPress=Gesture.LongPress().minDuration(450).maxDistance(12).onStart(()=>{runOnJS(onControls)();});
 return <GestureHandlerRootView style={{width:width,height:height}}><GestureDetector gesture={Gesture.Simultaneous(gesture,longPress)}><View style={{width:width,height:height}}><CurlPanContext.Provider value={gesture}>{p.children}</CurlPanContext.Provider>{ready&&effect&&front&&next&&previous&&<Animated.View pointerEvents="none" style={[{position:'absolute',inset:0},canvasStyle]}><Canvas style={{width:width,height:height}}><Fill><Shader source={effect} uniforms={uniforms}><ImageShader image={front} fit="fill" rect={{x:0,y:0,width:width,height:height}}/><ImageShader image={next} fit="fill" rect={{x:0,y:0,width:width,height:height}}/><ImageShader image={previous} fit="fill" rect={{x:0,y:0,width:width,height:height}}/></Shader></Fill></Canvas></Animated.View>}</View></GestureDetector></GestureHandlerRootView>;
}
