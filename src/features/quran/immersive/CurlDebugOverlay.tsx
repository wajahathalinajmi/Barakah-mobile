import React,{useEffect,useState} from 'react';
import {Text,View} from 'react-native';
import {runOnJS,useFrameCallback,useSharedValue,type SharedValue} from 'react-native-reanimated';
export function CurlDebugOverlay({compiled,error,progress,textures}:{compiled:boolean;error?:string;progress:SharedValue<number>;textures:{width:number;height:number}[]}){
 const [js,setJs]=useState(0),[ui,setUi]=useState(0),[fold,setFold]=useState(0);
 const since=useSharedValue(0),frames=useSharedValue(0);
 useEffect(()=>{let id=0,count=0,start=performance.now();const tick=(now:number)=>{count++;if(now-start>=1000){setJs(count*1000/(now-start));start=now;count=0;}id=requestAnimationFrame(tick);};id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id);},[]);
 useFrameCallback(frame=>{if(!since.value)since.value=frame.timestamp;frames.value++;const elapsed=frame.timestamp-since.value;if(elapsed>=1000){runOnJS(setUi)(frames.value*1000/elapsed);runOnJS(setFold)(progress.value);frames.value=0;since.value=frame.timestamp;}});
 return <View pointerEvents="none" style={{position:'absolute',top:4,left:4,right:4,backgroundColor:'#000C',padding:6}}><Text style={{color:'white',fontSize:11}}>Shader compiled: {compiled?'yes':'no'}{error?'\n'+error:''}{'\n'}Fold {fold.toFixed(3)} · JS {js.toFixed(1)} FPS · UI callbacks {ui.toFixed(1)} FPS{'\n'}Textures {textures.length} · {textures.reduce((n,t)=>n+t.width*t.height*4,0)} RGBA bytes (estimate)</Text></View>;
}
