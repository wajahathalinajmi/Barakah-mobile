import {isAccountFrozen} from '../features/account/lifecycle';
import * as SQLite from 'expo-sqlite';
export type NoteDraft={version:1;editing:string;title:string;body:string;creationId?:string};
let database:Promise<SQLite.SQLiteDatabase>|undefined;
const writes=new Map<string,Promise<void>>();
async function db(){database??=SQLite.openDatabaseAsync('barakah-drafts.db').then(async value=>{await value.execAsync('CREATE TABLE IF NOT EXISTS note_drafts (owner TEXT PRIMARY KEY NOT NULL, draft TEXT NOT NULL)');return value;}).catch(error=>{database=undefined;throw error;});return database;}
export async function readNoteDraft(owner:string):Promise<NoteDraft|null>{
 if(!owner)throw Error('Sign in to restore your draft.');await writes.get(owner)?.catch(()=>{});
 const row=await(await db()).getFirstAsync<{draft:string}>('SELECT draft FROM note_drafts WHERE owner = ?',owner);if(!row)return null;
 let value:unknown;try{value=JSON.parse(row.draft);}catch{throw Error('Your saved draft needs recovery. It has not been overwritten.');}
 const d=value as Partial<NoteDraft>;if(d?.version!==1||typeof d.editing!=='string'||typeof d.title!=='string'||typeof d.body!=='string'||(d.creationId!==undefined&&typeof d.creationId!=='string'))throw Error('This draft format needs recovery. It has not been overwritten.');return d as NoteDraft;
}
export function writeNoteDraft(owner:string,draft:NoteDraft):Promise<void>{
 if(isAccountFrozen(owner))return Promise.reject(Error('Account deletion is pending.'));
 if(!owner)return Promise.reject(Error('Draft owner is missing.'));const snapshot=JSON.stringify(draft);
 const task=(writes.get(owner)??Promise.resolve()).catch(()=>{}).then(async()=>{if(isAccountFrozen(owner))return;await(await db()).runAsync('INSERT INTO note_drafts(owner,draft) VALUES (?,?) ON CONFLICT(owner) DO UPDATE SET draft=excluded.draft',owner,snapshot);});
 writes.set(owner,task);void task.finally(()=>{if(writes.get(owner)===task)writes.delete(owner);}).catch(()=>{});return task;
}

export async function deleteOwnerNoteDraft(owner:string){
 if(!owner||!isAccountFrozen(owner))throw Error('Freeze owner before cleanup.');
 await writes.get(owner)?.catch(()=>{});
 await(await db()).runAsync('DELETE FROM note_drafts WHERE owner = ?',owner);
}
