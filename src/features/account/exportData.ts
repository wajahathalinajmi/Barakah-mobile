import {accountCopy} from './accountCopy';
import type {TrackerState} from '../../types/tracker';
export function accountExport(owner:string,currentOwner:string|null,state:TrackerState){
 if(!owner||owner!==currentOwner)throw Error('Account changed. Export cancelled.');
 const { _syncMeta:ignored,...tracker}=state;
 return JSON.stringify({format:'barakah-account-export',version:1,owner,tracker},null,2);
}
export async function shareAccountExport(owner:string,currentOwner:()=>string|null,state:TrackerState){
 const json=accountExport(owner,currentOwner(),state);
 const {File,Paths}=require('expo-file-system') as typeof import('expo-file-system');const sharing=require('expo-sharing') as typeof import('expo-sharing');
 if(!await sharing.isAvailableAsync())throw Error('System sharing is unavailable.');
 const file=new File(Paths.cache,`barakah-export-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
 try{file.create();file.write(json);if(currentOwner()!==owner)throw Error('Account changed.');await sharing.shareAsync(file.uri,{mimeType:'application/json',dialogTitle:accountCopy.export});}
 finally{if(file.exists)file.delete();}
}
