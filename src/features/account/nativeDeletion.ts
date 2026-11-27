import {forgetAccountStatusProof} from './accountStatusProofs';
import {supabase,supabaseUrl,supabasePublicKey} from '../../services/supabase';
import {deleteOwnerLocalState} from '../../services/localDatabase';
import {deleteOwnerNoteDraft} from '../../services/noteDrafts';
import {DeletionMachine} from './deletionMachine';
import {freezeAccount} from './lifecycle';
import {markPendingDeletion,deletionProof,clearPendingDeletion,deletionAcknowledged,acknowledgeDeletion} from './pendingDeletion';
const machines=new Map<string,DeletionMachine>();
const bindings=new Map<string,()=>string|null>();
export function nativeDeletion(owner:string,currentOwner:()=>string|null){
 bindings.set(owner,currentOwner);let machine=machines.get(owner);if(machine)return machine;
 machine=new DeletionMachine(owner,{
 currentOwner:()=>bindings.get(owner)?.()??null,
 async reauthenticate(password,providedEmail){const existing=await supabase.auth.getSession();if(existing.data.session&&existing.data.session.user.id!==owner)throw Error('Account changed.');const email=existing.data.session?.user.email??providedEmail?.trim();if(!email)throw Error('Password authentication unavailable.');const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error||!data.session||data.user?.id!==owner)throw Error('Authentication failed.');return {owner:data.user.id,token:data.session.access_token};},
 freeze:freezeAccount,mark:markPendingDeletion,proof:deletionProof,clear:clearPendingDeletion,acknowledged:deletionAcknowledged,acknowledge:acknowledgeDeletion,
 async request(token,statusOnly){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);try{
 const response=await fetch(supabaseUrl+'/functions/v1/delete-account',{method:'POST',headers:{apikey:supabasePublicKey,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({statusOnly}),signal:controller.signal});
 const body=await response.json();if(response.status===409&&body.code==='reauthenticate')return 'reauthenticate';if(!response.ok||body.status!=='deleted'||body.owner!==owner)throw Error('Deletion not confirmed.');return 'deleted';}finally{clearTimeout(timer);}},
 async clean(id){await deleteOwnerLocalState(id);await deleteOwnerNoteDraft(id);const {data,error}=await supabase.auth.getSession();if(error)throw error;if(data.session?.user.id===id){const result=await supabase.auth.signOut({scope:'local'});if(result.error)throw result.error;}await forgetAccountStatusProof(id);},
 });machines.set(owner,machine);return machine;
}
