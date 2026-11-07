import React from 'react';
import { Image, Pressable, Text, View, type TextProps, type GestureResponderEvent, type ViewProps, type ImageSourcePropType } from 'react-native';
import { useApp } from '@/state/AppProvider';
import { homeTheme } from './homeTheme';
import { homeIcons } from './homeAssets';
export function useHomeColors() { return homeTheme(useApp().state.appearance === 'dark'); }
export function HomeText({ editorial=false, style, ...props }: TextProps & {editorial?:boolean}) {
  const c=useHomeColors();return <Text {...props} style={[{fontFamily:editorial?'HomeHeading':'HomeBody',fontSize:12,lineHeight:17,color:c.text,includeFontPadding:false},style]}/>;
}
export function HomeIcon({name,size=24,white=false}:{name:keyof typeof homeIcons;size?:number;white?:boolean}){
 const c=useHomeColors();return <Image accessible={false} source={homeIcons[name][white?'white':c.dark?'dark':'light']} style={{width:size,height:size,tintColor:white?'#E4EBDF':c.icon}}/>;
}
export function HomePanel({style,...props}:ViewProps){const c=useHomeColors();return <View {...props} style={[{borderWidth:.75,borderColor:c.border,backgroundColor:c.panel,borderRadius:11,padding:10,marginBottom:12,overflow:'hidden'},style]}/>;}
export function HomeArrow({label,onPress,onLongPress}:{label:string;onPress:()=>void;onLongPress?:()=>void}){const c=useHomeColors();return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} onLongPress={onLongPress} accessibilityHint={onLongPress?'Long press for suggestion details and dismissal':undefined} accessibilityActions={onLongPress?[{name:'dismiss',label:'Suggestion details and dismissal'}]:undefined} onAccessibilityAction={onLongPress?event=>{if(event.nativeEvent.actionName==='dismiss')onLongPress();}:undefined} style={{width:44,minHeight:44,marginHorizontal:-6,marginVertical:-6,borderRadius:22,alignItems:'center',justifyContent:'center'}}><View style={{width:28,height:28,borderRadius:14,backgroundColor:c.elevated,alignItems:'center',justifyContent:'center'}}><HomeIcon name="arrow" size={16}/></View></Pressable>;}
export function HomeResume({onPress,label='Resume',accessibilityLabel,onLongPress}:{onPress:(event:GestureResponderEvent)=>void;label?:string;accessibilityLabel?:string;onLongPress?:()=>void}){const c=useHomeColors();return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel||label} onPress={onPress} onLongPress={onLongPress} accessibilityHint={onLongPress?'Long press for suggestion details and dismissal':undefined} accessibilityActions={onLongPress?[{name:'dismiss',label:'Suggestion details and dismissal'}]:undefined} onAccessibilityAction={onLongPress?event=>{if(event.nativeEvent.actionName==='dismiss')onLongPress();}:undefined} style={{minWidth:88,minHeight:44,justifyContent:'center'}}><View style={{minHeight:30,paddingHorizontal:12,borderRadius:8,backgroundColor:c.forest,flexDirection:'row',gap:9,alignItems:'center',justifyContent:'center'}}><HomeText style={{color:'#E4EBDF',fontSize:11}}>{label}</HomeText><HomeIcon name="resume" size={14} white/></View></Pressable>;}
const ornaments = {
 'header-left': {light:require('../../../assets/home/artwork/header-left-light.png'),dark:require('../../../assets/home/artwork/header-left-dark.png')},
 'header-right': {light:require('../../../assets/home/artwork/header-right-light.png'),dark:require('../../../assets/home/artwork/header-right-dark.png')},
 'quran-corner': {light:require('../../../assets/home/artwork/quran-corner-light.png'),dark:require('../../../assets/home/artwork/quran-corner-dark.png')},
 'dhikr-corner': {light:require('../../../assets/home/artwork/dhikr-corner-light.png'),dark:require('../../../assets/home/artwork/dhikr-corner-dark.png')},
 'badge-frame': {light:require('../../../assets/home/artwork/badge-frame-light.png'),dark:require('../../../assets/home/artwork/badge-frame-dark.png')},
 'header-atmosphere': {light:require('../../../assets/home/artwork/header-atmosphere-light.png'),dark:require('../../../assets/home/artwork/header-atmosphere-dark.png')},
} as const;
export function homeArtwork(kind:keyof typeof ornaments,dark:boolean){return ornaments[kind][dark?'dark':'light'];}
export function HomeOrnament({kind='header-right'}:{kind?:'header-left'|'header-right'|'quran-corner'|'dhikr-corner'}){const c=useHomeColors(),small=kind.endsWith('corner');return <Image accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none" resizeMode="contain" source={homeArtwork(kind,c.dark)} style={small?{position:'absolute',width:36,height:42,right:0,bottom:0,opacity:.24}:{position:'absolute',width:kind==='header-left'?59:66,height:kind==='header-left'?111:125,left:kind==='header-left'?-14:undefined,right:kind==='header-right'?-14:undefined,top:kind==='header-left'?8:14,opacity:.25}}/>;}
export function HomeGlyph({name,compact=false}:{name:keyof typeof homeIcons;compact?:boolean}){const c=useHomeColors();return <View style={{width:compact?28:32,height:compact?28:32,borderRadius:9,backgroundColor:c.elevated,alignItems:'center',justifyContent:'center'}}><HomeIcon name={name} size={compact?19:22}/></View>;}

export function HomeBackdrop({source,resizeMode='cover',style,...props}:ViewProps & {source:ImageSourcePropType;resizeMode?:'cover'|'contain'}){
 return <View {...props} style={style}><Image accessible={false} pointerEvents="none" source={source} resizeMode={resizeMode} style={{position:'absolute',left:0,top:0,right:0,bottom:0,width:undefined,height:undefined}}/>{props.children}</View>;
}
