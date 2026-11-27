import {subscribeSyncAuthFailure} from './syncAuthFailure';
import {AppState} from 'react-native';
import {createRemoteDeletionCheck,fetchOwnerDeletionStatus} from './remoteDeletionCheck';
import {readAccountStatusProofs} from './accountStatusProofs';
export function startDeletionWatch(endpoint:string,publicKey:string,currentOwner:()=>string|null){
 const check=createRemoteDeletionCheck({proofs:readAccountStatusProofs,status:(proof,signal)=>fetchOwnerDeletionStatus(endpoint,publicKey,proof,signal),async clean(proof){
  const pending=require('./pendingDeletion') as typeof import('./pendingDeletion');
  // A positive matching server attestation is required before creating a marker.
  await pending.markPendingDeletion(proof.owner,proof.token);await pending.acknowledgeDeletion(proof.owner);
  const {nativeDeletion}=require('./nativeDeletion') as typeof import('./nativeDeletion');await nativeDeletion(proof.owner,currentOwner).run();
 }});
 let active=!AppState.currentState||AppState.currentState==='active';
 let stopped=false;let flight:Promise<void>|undefined;let queued=false;
 function run(){
  if(!active||stopped)return;
  if(flight){queued=true;return;}
  flight=check.check();
  void flight.finally(()=>{flight=undefined;if(queued){queued=false;run();}});
 }
 const subscription=AppState.addEventListener('change',state=>{
  const wasActive=active;active=state==='active';
  if(!active){queued=false;check.cancel();}else if(!wasActive)run();
 });
 const unsubscribe=subscribeSyncAuthFailure(run);
 run();
 return()=>{stopped=true;queued=false;check.cancel();subscription.remove();unsubscribe();};
}
