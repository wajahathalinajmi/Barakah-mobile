export type StatusProof={owner:string;token:string};
export type RemoteDeletionDependencies={proofs:()=>Promise<StatusProof[]>;status:(proof:StatusProof,signal:AbortSignal)=>Promise<'deleted'|'present'|'unknown'>;clean:(proof:StatusProof)=>Promise<void>};
export function createRemoteDeletionCheck(deps:RemoteDeletionDependencies){
 let flight:Promise<void>|undefined;let controller:AbortController|undefined;
 return {check(){if(flight)return flight;controller=new AbortController();const signal=controller.signal;
 flight=(async()=>{for(const proof of await deps.proofs()){if(signal.aborted)return;let status:'deleted'|'present'|'unknown'='unknown';try{status=await deps.status(proof,signal);}catch{/* Offline/invalid credentials never prove deletion. */}if(signal.aborted)return;if(status==='deleted')await deps.clean(proof);}})().catch(()=>{/* Keep data and proof for retry. */}).finally(()=>{flight=undefined;});return flight;},cancel(){controller?.abort();}};
}
export async function fetchOwnerDeletionStatus(endpoint:string,publicKey:string,proof:StatusProof,signal:AbortSignal):Promise<'deleted'|'present'|'unknown'>{
 const controller=new AbortController();const abort=()=>controller.abort();if(signal.aborted)return 'unknown';signal.addEventListener('abort',abort,{once:true});const timer=setTimeout(abort,8000);
 try{const response=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+proof.token,apikey:publicKey,'Content-Type':'application/json'},body:JSON.stringify({statusOnly:true}),signal:controller.signal});const body=await response.json();if(response.status===200&&body.status==='deleted'&&body.owner===proof.owner)return 'deleted';if(response.status===409&&body.code==='reauthenticate')return 'present';return 'unknown';}catch{return 'unknown';}finally{clearTimeout(timer);signal.removeEventListener('abort',abort);}
}
