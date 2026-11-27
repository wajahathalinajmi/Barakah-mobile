// Access proof only, never a refresh token or tracker content. Deletion checks
// require a server-verified owner match; an expired proof cannot authorize writes.
const secure=()=>require('expo-secure-store') as typeof import('expo-secure-store');
const index='barakah.accountStatus.owners.v1';
const key=(owner:string)=>{if(!/^[A-Za-z0-9-]{1,100}$/.test(owner))throw Error('Invalid owner');return 'barakah.accountStatus.'+owner;};
let serial=Promise.resolve();
function ordered(fn:()=>Promise<void>){const next=serial.then(fn);serial=next.catch(()=>{});return next;}
async function list(){const raw=await secure().getItemAsync(index);if(!raw)return [] as string[];const v:unknown=JSON.parse(raw);if(!Array.isArray(v)||v.some(x=>typeof x!=='string'))throw Error('Invalid owner index');return v as string[];}
export function rememberAccountStatusProof(owner:string,token:string){return ordered(async()=>{key(owner);if(!token)return;await secure().setItemAsync(index,JSON.stringify([...new Set([...(await list()),owner])]));await secure().setItemAsync(key(owner),token);});}
export async function readAccountStatusProofs(){await serial;const entries:{owner:string;token:string}[]=[];for(const owner of await list()){const token=await secure().getItemAsync(key(owner));if(token)entries.push({owner,token});}return entries;}
export function forgetAccountStatusProof(owner:string){return ordered(async()=>{await secure().deleteItemAsync(key(owner));const remaining=(await list()).filter(x=>x!==owner);if(remaining.length)await secure().setItemAsync(index,JSON.stringify(remaining));else await secure().deleteItemAsync(index);});}
