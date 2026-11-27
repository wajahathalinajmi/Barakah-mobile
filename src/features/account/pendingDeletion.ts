import type {PendingDeletion} from './deletionMachine';
const indexKey='barakah.deletion.owners.v1';
const key=(owner:string)=>{if(!/^[a-zA-Z0-9-]{1,100}$/.test(owner))throw Error('Invalid owner.');return 'barakah.deletion.'+owner;};
const secure=()=>require('expo-secure-store') as typeof import('expo-secure-store');
let serial=Promise.resolve();
function ordered(fn:()=>Promise<void>){const next=serial.then(fn);serial=next.catch(()=>{});return next;}
async function owners():Promise<string[]>{const raw=await secure().getItemAsync(indexKey);if(!raw)return [];const v:unknown=JSON.parse(raw);if(!Array.isArray(v)||v.some(x=>typeof x!=='string'))throw Error('Deletion recovery needs attention.');return v;}
export async function pendingDeletionOwner(owner?:string|null){await serial;const list=await owners();const selected=owner?(list.includes(owner)?owner:null):list[0]??null;return selected;}
export function markPendingDeletion(owner:string,token:string){return ordered(async()=>{
 // Index first: even an interrupted marker write freezes the owner at startup.
 const list=await owners();await secure().setItemAsync(indexKey,JSON.stringify([...new Set([...list,owner])]));
 await secure().setItemAsync(key(owner),JSON.stringify({version:1,owner} satisfies PendingDeletion));
 // Separate protected credential, never tracker content or a sync payload.
 await secure().setItemAsync(key(owner)+'.proof',token);
});}
export async function deletionProof(owner:string){return secure().getItemAsync(key(owner)+'.proof');}
export function clearPendingDeletion(owner:string){return ordered(async()=>{
 await secure().deleteItemAsync(key(owner)+'.proof');
 const list=(await owners()).filter(x=>x!==owner);if(list.length)await secure().setItemAsync(indexKey,JSON.stringify(list));else await secure().deleteItemAsync(indexKey);
 await secure().deleteItemAsync(key(owner));
});}

export async function deletionAcknowledged(owner:string){const raw=await secure().getItemAsync(key(owner));if(!raw)return false;const marker=JSON.parse(raw);return marker.version===1&&marker.owner===owner&&marker.serverConfirmed===true;}
export function acknowledgeDeletion(owner:string){return ordered(async()=>{await secure().setItemAsync(key(owner),JSON.stringify({version:1,owner,serverConfirmed:true}));});}
