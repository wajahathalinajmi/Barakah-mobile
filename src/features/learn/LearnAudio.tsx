import React, { createContext, useCallback, useContext, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { Copy, useLearnColors } from './LearnUI';
const AudioContext = createContext<{active:string;playing:boolean;buffering:boolean;error:string|null;current:number;duration:number;play:(url:string)=>void;seek:(seconds:number)=>void;stop:()=>void}>({active:'',playing:false,buffering:false,error:null,current:0,duration:0,play:()=>{},seek:()=>{},stop:()=>{}});
export function LearnAudioProvider({children}:{children:React.ReactNode}) {
  const player=useAudioPlayer(null,{updateInterval:500}); const status=useAudioPlayerStatus(player); const [active,setActive]=useState('');
  useFocusEffect(useCallback(()=>()=>{player.pause();},[player]));
  function play(url:string) {try {if(active===url && !status.didJustFinish && !status.error) {if(status.playing)player.pause();else player.play();} else {player.replace({uri:url});setActive(url);player.play();}}catch {Alert.alert('Audio unavailable','Please check your connection and try again.');}}
  return <AudioContext.Provider value={{active,playing:status.playing,buffering:status.isBuffering,error:status.error,current:status.currentTime||0,duration:status.duration||0,play,stop:()=>player.pause(),seek:(seconds)=>{void player.seekTo(seconds).catch(()=>{});}}}>{children}</AudioContext.Provider>;
}
function time(n:number){return `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`;}
export function LearnAudio({url}:{url:string}) {const audio=useContext(AudioContext);const c=useLearnColors();const active=audio.active===url;return <View style={{marginTop:12,marginBottom:3,paddingHorizontal:10,paddingVertical:5,borderRadius:22,backgroundColor:c.soft,borderWidth:1,borderColor:c.line}}><View style={{flexDirection:'row',alignItems:'center',gap:8}}><Pressable accessibilityRole="button" accessibilityLabel={active&&audio.playing?'Pause recitation':'Listen to recitation'} onPress={()=>audio.play(url)} style={{minWidth:48,minHeight:48,alignItems:'center',justifyContent:'center'}}><Copy style={{color:c.link,fontSize:15}}>{active&&audio.playing?'Ⅱ':'▶'}</Copy></Pressable><Copy style={{color:c.muted,fontSize:9,flex:1}}>{active&&audio.error?'Audio unavailable · tap Listen to retry':active&&audio.buffering?'Loading audio…':active?`${time(audio.current)} / ${time(audio.duration)}`:'Listen'}</Copy>{active&&<Pressable accessibilityRole="button" accessibilityLabel="Replay recitation" onPress={()=>audio.seek(0)} style={{minHeight:48,minWidth:48,justifyContent:'center'}}><Copy style={{color:c.link}}>↺</Copy></Pressable>}</View></View>;}


export function useLearnAudio(){return useContext(AudioContext);}
