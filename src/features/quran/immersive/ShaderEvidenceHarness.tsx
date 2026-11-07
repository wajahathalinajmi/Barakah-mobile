import React,{useMemo,useState} from 'react';
import {View,Text,Pressable,useWindowDimensions} from 'react-native';
import {Canvas,Fill,Shader,ImageShader,Skia,useImage} from '@shopify/react-native-skia';
import {useSharedValue,useDerivedValue} from 'react-native-reanimated';
import {curlShader} from './curlShader';
import {CurlDebugOverlay} from './CurlDebugOverlay';
function Slider({label,value,max,onChange}:{label:string;value:number;max:number;onChange:(v:number)=>void}){
 const [width,setWidth]=useState(1);
 return <View><Text>{label}: {value.toFixed(3)}</Text><View onLayout={e=>setWidth(e.nativeEvent.layout.width)} onStartShouldSetResponder={()=>true} onMoveShouldSetResponder={()=>true} onResponderGrant={e=>onChange(Math.max(0,Math.min(max,e.nativeEvent.locationX/width*max)))} onResponderMove={e=>onChange(Math.max(0,Math.min(max,e.nativeEvent.locationX/width*max)))} style={{height:36,backgroundColor:'#D8DECF',justifyContent:'center'}}><View style={{height:4,width:`${value/max*100}%`,backgroundColor:'#405B48'}}/></View></View>;
}
export default function ShaderEvidenceHarness(){return __DEV__?<Harness/>:null;}
function Harness(){
 const {width,height}=useWindowDimensions();const h=Math.max(180,height-350);
 const [p,setP]=useState(.25),[r,setR]=useState(.3),[a,setA]=useState(Math.PI/2),[y,setY]=useState(.5);
 const progress=useSharedValue(p);React.useEffect(()=>{progress.value=p;},[p]);
 const front=useImage(require('./fixtures/front.png')),next=useImage(require('./fixtures/next.png'));
 const result=useMemo(()=>{try{const effect=Skia.RuntimeEffect.Make(curlShader);const error=effect?'':'RuntimeEffect.Make returned null (no compiler details supplied)';console.info('[Mushaf curl] shader compiled: '+!!effect,error);return {effect,error};}catch(e){const error=String(e);console.error('[Mushaf curl] shader compiled: no',error);return {effect:null,error};}},[]);
 const uniforms=useDerivedValue(()=>({size:[width,h],progress:progress.value,touchY:y*h,direction:1,radiusStart:r,radiusEnd:r,cornerTilt:0,angleOverride:a-Math.PI/2,useAngleOverride:1,backsideOpacity:.2,shadowStrength:.22,edgeFeather:1,paper:[.98,.973,.949,1]}));
 return <View style={{flex:1,paddingTop:30,backgroundColor:'#FAF8F2'}}><Text>Shader evidence · static test textures</Text><View style={{flexDirection:'row'}}>{[.25,.5,.75].map(v=><Pressable key={v} onPress={()=>setP(v)} style={{padding:12}}><Text>{v}</Text></Pressable>)}</View>
 <Slider label="Fold" value={p} max={1.8} onChange={setP}/><Slider label="Radius / width" value={r} max={.6} onChange={setR}/><Slider label="Angle radians" value={a} max={Math.PI} onChange={setA}/><Slider label="Touch Y / height" value={y} max={1} onChange={setY}/>
 <View style={{width,height:h}}>{result.effect&&front&&next&&<Canvas style={{width,height:h}}><Fill><Shader source={result.effect} uniforms={uniforms}><ImageShader image={front} fit="fill" rect={{x:0,y:0,width,height:h}}/><ImageShader image={next} fit="fill" rect={{x:0,y:0,width,height:h}}/></Shader></Fill></Canvas>}<CurlDebugOverlay compiled={!!result.effect} error={result.error} progress={progress} textures={[front,next].filter(t=>t!==null).map(t=>({width:t.width(),height:t.height()}))}/></View></View>;
}
