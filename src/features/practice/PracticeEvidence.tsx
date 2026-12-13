import React from 'react';
import {View} from 'react-native';
import {PracticeAction} from './PracticeCard';
export function PracticeEvidence({label,open,onPress,children}:{label:string;open:boolean;onPress:()=>void;children:React.ReactNode}){
 return <View><PracticeAction label={label} onPress={onPress} selected={open}/>{open&&<View>{children}</View>}</View>;
}
