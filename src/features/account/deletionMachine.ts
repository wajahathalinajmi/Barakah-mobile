export type DeletionStage='idle'|'confirming'|'reauthenticating'|'freezing'|'requesting'|'cleaning'|'done'|'failed';
export type PendingDeletion={version:1;owner:string};
export type DeleteDependencies={
 currentOwner:()=>string|null; reauthenticate:(password:string,email?:string)=>Promise<{owner:string;token:string}>;
 freeze:(owner:string)=>Promise<void>;mark:(owner:string,token:string)=>Promise<void>;proof:(owner:string)=>Promise<string|null>;
 request:(token:string,statusOnly:boolean)=>Promise<'deleted'|'reauthenticate'>;
 acknowledged:(owner:string)=>Promise<boolean>;acknowledge:(owner:string)=>Promise<void>;
 clean:(owner:string)=>Promise<void>;clear:(owner:string)=>Promise<void>;
};
export class DeletionMachine{
 serverConfirmed=false;
 stage:DeletionStage='idle';private busy=false;private listeners=new Set<()=>void>();
 constructor(readonly owner:string,private deps:DeleteDependencies){}
 subscribe=(fn:()=>void)=>{this.listeners.add(fn);return()=>{this.listeners.delete(fn);};};
 private set(stage:DeletionStage){this.stage=stage;this.listeners.forEach(f=>f());}
 confirm(){if(!this.busy)this.set('confirming');}cancel(){if(!this.busy)this.set('idle');}
 async run(password?:string,email?:string){
 if(this.busy)return;this.busy=true;
 try{
  let token:string|null=null;
  if(await this.deps.acknowledged(this.owner)){this.serverConfirmed=true;this.set('freezing');await this.deps.freeze(this.owner);this.set('cleaning');await this.deps.clean(this.owner);await this.deps.clear(this.owner);this.set('done');return;}
  if(password!==undefined){this.set('reauthenticating');if(this.deps.currentOwner()&&this.deps.currentOwner()!==this.owner)throw Error('Account changed.');const auth=await this.deps.reauthenticate(password,email);if(auth.owner!==this.owner||this.deps.currentOwner()!==this.owner)throw Error('Account changed.');token=auth.token;}
  else token=await this.deps.proof(this.owner);
  if(!token)throw Error('Fresh authentication required.');
  this.set('freezing');await this.deps.freeze(this.owner);
  if(password!==undefined)await this.deps.mark(this.owner,token);
  this.set('requesting');
  // A signed expired credential can only establish that its owner is already gone;
  // it never authorizes deletion of an existing account.
  let result=await this.deps.request(token,password===undefined);
  if(result==='reauthenticate'&&password===undefined)result=await this.deps.request(token,false);
  if(result==='reauthenticate')throw Error('Fresh authentication required.');
  this.serverConfirmed=true;
  await this.deps.acknowledge(this.owner);
  this.set('cleaning');await this.deps.clean(this.owner);await this.deps.clear(this.owner);this.set('done');
 }catch{this.set('failed');}finally{this.busy=false;}
 }
}
