import {isAccountFrozen} from './lifecycle';
import React,{useRef,useState,useSyncExternalStore} from 'react';
import {Alert,Pressable,ScrollView,TextInput,View} from 'react-native';
import {useApp} from '../../state/AppProvider';
import {WebPanel,WebText,useWebsiteColors} from '../../components/WebsiteUI';
import {accountCopy as copy} from './accountCopy';
import {nativeDeletion} from './nativeDeletion';
import {shareAccountExport} from './exportData';
function Action({label,onPress,disabled=false}:{label:string;onPress:()=>void;disabled?:boolean}){const c=useWebsiteColors();return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={{minHeight:48,minWidth:44,padding:12,borderWidth:1,borderColor:c.line,borderRadius:8,justifyContent:'center'}}><WebText style={{fontSize:14,lineHeight:22}}>{label}</WebText></Pressable>;}
export function AccountActions({recoveryOwner}:{recoveryOwner?:string}){
 const app=useApp(),c=useWebsiteColors(),[password,setPassword]=useState(''),[sharing,setSharing]=useState(false),current=useRef(app.session?.user.id??null);current.current=app.session?.user.id??null;
 const owner=recoveryOwner??app.session?.user.id;React.useEffect(()=>setPassword(''),[owner]);if(!owner)return null;
 return <AccountBody key={owner} owner={owner} currentOwner={app.accountOwner??(()=>current.current)} password={password} setPassword={setPassword} sharing={sharing} setSharing={setSharing} state={app.state}/>;
}
function AccountBody({owner,currentOwner,password,setPassword,sharing,setSharing,state}:{owner:string;currentOwner:()=>string|null;password:string;setPassword:(s:string)=>void;sharing:boolean;setSharing:(v:boolean)=>void;state:ReturnType<typeof useApp>['state']}){
 const [email,setEmail]=useState('');const c=useWebsiteColors(),machine=nativeDeletion(owner,currentOwner),stage=useSyncExternalStore(machine.subscribe,()=>machine.stage,()=>machine.stage);
 const busy=['reauthenticating','freezing','requesting','cleaning'].includes(stage);
 const exportData=()=>Alert.alert(copy.export,copy.exportWarning,[{text:copy.cancel,style:'cancel'},{text:copy.exportConfirm,onPress:()=>{if(sharing)return;setSharing(true);void shareAccountExport(owner,currentOwner,state).catch(()=>Alert.alert(copy.exportFailed)).finally(()=>setSharing(false));}}]);
 return <WebPanel><WebText accessibilityRole="header" style={{fontSize:18,lineHeight:27}}>{copy.title}</WebText>
 <View style={{gap:12,marginTop:12}}>
 {stage==='idle'&&<><Action label={copy.export} onPress={exportData} disabled={sharing}/><Action label={copy.delete} onPress={()=>machine.confirm()}/></>}
 {stage==='confirming'&&<><WebText style={{fontSize:14,lineHeight:22}}>{copy.warning}</WebText><Action label={copy.export} onPress={exportData} disabled={sharing}/><TextInput accessibilityLabel={copy.password} placeholder={copy.password} placeholderTextColor={c.muted} secureTextEntry autoCapitalize="none" value={password} onChangeText={setPassword} style={{minHeight:48,padding:12,color:c.text,borderWidth:1,borderColor:c.line}}/><Action label={copy.confirm} disabled={!password||sharing} onPress={()=>{const value=password;setPassword('');void machine.run(value);}}/><Action label={copy.cancel} onPress={()=>{setPassword('');machine.cancel();}}/></>}
 {busy&&<WebText accessibilityRole="alert" style={{fontSize:14,lineHeight:22}}>{copy.busy}</WebText>}
 {stage==='failed'&&<><WebText accessibilityRole="alert" style={{fontSize:14,lineHeight:22}}>{machine.serverConfirmed?copy.failedCleanup:isAccountFrozen(owner)?copy.failed:copy.failedBeforeRequest}</WebText><WebText>{copy.fresh}</WebText><TextInput accessibilityLabel={copy.email} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={{minHeight:48,padding:12,color:c.text,borderWidth:1,borderColor:c.line}}/><TextInput secureTextEntry accessibilityLabel={copy.password} value={password} onChangeText={setPassword} style={{minHeight:48,padding:12,color:c.text,borderWidth:1,borderColor:c.line}}/><Action label={copy.retry} onPress={()=>{const value=password;setPassword('');void machine.run(value||undefined,email);}}/></>}
 {stage==='done'&&<WebText accessibilityRole="alert">{copy.done}</WebText>}
 </View></WebPanel>;
}
export function AccountRecovery({owner,onFinish}:{owner:string;onFinish:()=>void}){const {SafeAreaView}=require('react-native-safe-area-context');const app=useApp(),machine=nativeDeletion(owner,app.accountOwner??(()=>app.session?.user.id??null));const stage=useSyncExternalStore(machine.subscribe,()=>machine.stage,()=>machine.stage);React.useEffect(()=>{void machine.run();},[owner]);return <SafeAreaView style={{flex:1}}><ScrollView contentContainerStyle={{padding:18}} style={{flex:1,backgroundColor:app.state.appearance==='dark'?'#111813':'#FAFAF7'}}><AccountActions recoveryOwner={owner}/><Action label={copy.returnToSignIn} onPress={onFinish} disabled={stage!=='done'}/></ScrollView></SafeAreaView>;}
