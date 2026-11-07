import {useCallback} from 'react';
import {BackHandler,Platform} from 'react-native';
import {useFocusEffect} from 'expo-router';
import {requireNativeModule} from 'expo';
export function useImmersiveReader(){useFocusEffect(useCallback(()=>{
 const back=BackHandler.addEventListener('hardwareBackPress',()=>true);
 let native:{setReaderImmersive?:(enabled:boolean)=>Promise<void>}|undefined;
 if(Platform.OS==='android'){try{native=requireNativeModule('BarakahQuranText');void native?.setReaderImmersive?.(true).catch(()=>{});}catch{/* Older native build: status-bar control remains available. */}}
 return()=>{back.remove();void native?.setReaderImmersive?.(false).catch(()=>{});};
 },[]));}
