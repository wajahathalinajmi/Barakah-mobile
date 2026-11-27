// Notification only: no cleanup, account IDs, credentials or activity in events.
const listeners=new Set<()=>void>();
export function subscribeSyncAuthFailure(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};}
export function notifySyncAuthFailure(){listeners.forEach(listener=>listener());}
type AuthProbe={getUser?:(token:string)=>Promise<{error:{status?:number}|null}>};
export async function confirmSyncAuthFailure(auth:AuthProbe,token:string,isCurrent:()=>boolean){
 if(!auth.getUser||!isCurrent())return;
 try{const {error}=await auth.getUser(token);if(isCurrent()&&(error?.status===401||error?.status===403))notifySyncAuthFailure();}catch{/* Network/configuration failures are not authentication evidence. */}
}
