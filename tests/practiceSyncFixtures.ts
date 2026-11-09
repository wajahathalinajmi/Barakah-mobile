import { TrackerSession, type LocalSnapshot, type SyncStatus, type WriteResult } from '../src/services/trackerSession';
import { clone, type Doc } from '../src/services/trackerProtocol';
export const date='2026-11-09',key=date+'|morning';
export const minimalRecord=():Doc=>({localDate:date,windowId:'morning',windowDefinitionVersion:1,contentVersion:'seen-me-1',scope:'collection'});
export const seed=():Doc=>({habits:[{id:'synthetic-intention',name:'Synthetic fixture',category:'Personal'}],logs:{},tasbeeh:[],tasbeehHistory:[],adhkarCounts:{},learnNotes:[],quran:{bookmarks:[]},savedDuas:[],practice:{version:1}});
/** Only transport/storage are fixtures; reconciliation/journal/operations use real production classes. */
export class SyntheticCloud {
 data:Doc;revision=0;receipts=new Set<string>();writes=0;loseReply=false;
 constructor(initial=seed()){this.data=clone(initial);}
 read=async()=>({data:clone(this.data),revision:this.revision});
 write=async(revision:number,ids:string[],data:Doc):Promise<WriteResult>=>{
  const applied=ids.filter(id=>this.receipts.has(id));
  if(revision===-1||applied.length||revision!==this.revision)return {status:'conflict',data:clone(this.data),revision:this.revision,applied_ids:applied};
  this.data=clone(data);this.revision++;this.writes++;ids.forEach(id=>this.receipts.add(id));
  if(this.loseReply){this.loseReply=false;throw new TypeError('Synthetic lost response after commit');}
  return {status:'applied',data:clone(this.data),revision:this.revision,applied_ids:ids};
 };
}
export function client(cloud:SyntheticCloud,initial?:LocalSnapshot){
 let stored=initial,value=seed(),status:SyncStatus='idle',error:string|undefined,offline=false;
 const session=new TrackerSession({readLocal:async()=>stored??null,writeLocal:async snapshot=>{stored=clone(snapshot);},readCloud:async()=>{if(offline)throw new TypeError('Synthetic offline');return cloud.read();},writeCloud:async(revision,ids,data)=>{if(offline)throw new TypeError('Synthetic offline');return cloud.write(revision,ids,data);},onChange:(next,_ready,s,e)=>{value=next;status=s;error=e;}},seed());
 return {session,get value(){return value;},get stored(){return stored;},get status(){return status;},get error(){return error;},set offline(v:boolean){offline=v;}};
}
export function putRecord(value:Doc,record=minimalRecord()):Doc{const next=clone(value);const practice=next.practice as Doc;practice.windows={...(practice.windows as Doc|undefined),[key]:clone(record)};return next;}
