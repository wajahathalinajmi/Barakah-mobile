type Handle = {freeze:()=>Promise<void>};
const handles=new Map<string,Handle>();const frozen=new Set<string>();const listeners=new Set<()=>void>();
export function registerAccountLifecycle(owner:string,handle:Handle){handles.set(owner,handle);return()=>{if(handles.get(owner)===handle)handles.delete(owner);};}
export function isAccountFrozen(owner:string){return frozen.has(owner);}
export function subscribeAccountFreeze(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};}
export async function freezeAccount(owner:string){frozen.add(owner);listeners.forEach(f=>f());await handles.get(owner)?.freeze();}
