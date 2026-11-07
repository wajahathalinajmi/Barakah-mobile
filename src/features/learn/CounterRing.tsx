import React from 'react';
import { View } from 'react-native';
// Each clipping window reveals a rotating semicircle. This keeps the website's
// continuous progress arc without adding another native drawing dependency.
export function CounterRing({percent,color,track}:{percent:number;color:string;track:string}) {
  const degrees=Math.max(0,Math.min(100,percent))*3.6;
  function half(right:boolean,rotation:number){return <View pointerEvents="none" style={{position:'absolute',left:right?27:0,top:0,width:27,height:54,overflow:'hidden'}}><View style={{position:'absolute',left:right?-27:0,top:0,width:54,height:54,transform:[{rotate:`${rotation}deg`}]}}><View style={{position:'absolute',left:27,top:0,width:27,height:54,overflow:'hidden'}}><View style={{position:'absolute',left:-27,top:0,width:54,height:54,borderRadius:27,borderWidth:2.4,borderColor:color}}/></View></View></View>;}
  return <View pointerEvents="none" style={{position:'absolute',left:3,top:3,width:54,height:54}}><View style={{position:'absolute',inset:0,borderRadius:27,borderWidth:2.4,borderColor:track}}/>{half(true,Math.min(180,degrees)-180)}{half(false,Math.max(0,degrees-180))}</View>;
}
