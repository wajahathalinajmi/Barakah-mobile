import type { TrackerState } from '../../types/tracker';
import type { JourneyAccess } from '../../config/featureFlags';
import { practiceManifest } from './manifest';
import { resolveCoreWindowEligibility } from './eligibility';
import { evaluateWindows, type WindowInstance, type WindowScheduleInput } from './windows';
import type { CoreWindowId } from './windowDefinitions';

export type PracticeRecord = Readonly<{
 localDate: string; windowId: CoreWindowId; windowDefinitionVersion: 1;
 contentVersion: string; scope: 'collection';
 link?: Readonly<{ intentionId: string; wroteLog: boolean }>;
}>;
export type PracticeNamespace = { version: 1; preferences?: PracticePreferences; windows?: Record<string, PracticeRecord> };
export type PracticePreferences = { morning?: { enabled?: true; linkedIntentionId?: string }; evening?: { enabled?: true; linkedIntentionId?: string }; quranResumeInCard?: true };
export type PracticeErrorCode = 'owner' | 'unsupported-version' | 'invalid-state' | 'ineligible' | 'content-version' | 'window' | 'record-conflict';
export class PracticeError extends Error {
 constructor(public readonly code: PracticeErrorCode) { super('Practice command rejected: '+code); this.name='PracticeError'; }
}
export const isObject=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
/** A future namespace is preserved by tracker normalization, never rewritten here. */
export function readPractice(state: Pick<TrackerState,'practice'>): PracticeNamespace | undefined {
 const raw=state.practice;
 if(raw===undefined)return undefined;
 if(!isObject(raw)||raw.version!==1)throw new PracticeError('unsupported-version');
 if(raw.windows!==undefined&&!isObject(raw.windows)||raw.preferences!==undefined&&!isObject(raw.preferences))throw new PracticeError('invalid-state');
 return raw as unknown as PracticeNamespace;
}
export function assertScalarTree(value:unknown):void {
 if(Array.isArray(value)||value===null||value===undefined)throw new PracticeError('invalid-state');
 if(isObject(value)){if(!Object.keys(value).length)throw new PracticeError('invalid-state');for(const v of Object.values(value))assertScalarTree(v);}
 else if(!['string','boolean','number'].includes(typeof value)||(typeof value==='number'&&!Number.isFinite(value)))throw new PracticeError('invalid-state');
}
export function writePractice(state:TrackerState,practice:PracticeNamespace):TrackerState {
 assertScalarTree(practice);return {...state,practice};
}
export type OwnerContext=Readonly<{ ownerId:string; activeOwnerId:string }>;
export function assertOwner(owner:OwnerContext):void {
 if(!owner||typeof owner.ownerId!=='string'||!owner.ownerId.trim()||owner.ownerId!==owner.activeOwnerId)throw new PracticeError('owner');
}
export type ConfirmPracticeInput=OwnerContext & Readonly<{
 environmentIdentity:unknown; journey:JourneyAccess; contentVersion:string;
 window:WindowInstance; schedule:WindowScheduleInput; nowInstant:number; updateIntention?:boolean;
}>;
export function validRecord(value:unknown):value is PracticeRecord {
 if(!isObject(value))return false;
 const allowed=['localDate','windowId','windowDefinitionVersion','contentVersion','scope','link'];
 if(Object.keys(value).some(k=>!allowed.includes(k))||!/^\d{4}-\d{2}-\d{2}$/.test(String(value.localDate))||!['morning','evening'].includes(String(value.windowId))||value.windowDefinitionVersion!==1||value.contentVersion!==practiceManifest.contentVersion||value.scope!=='collection')return false;
 if(value.link!==undefined&&(!isObject(value.link)||Object.keys(value.link).sort().join(',')!=='intentionId,wroteLog'||typeof value.link.intentionId!=='string'||!value.link.intentionId.trim()||typeof value.link.wroteLog!=='boolean'))return false;
 return true;
}
// No clock, counter, opening or intention checkbox calls this command implicitly.
export function confirmPractice(state:TrackerState,input:ConfirmPracticeInput):TrackerState {
 assertOwner(input);const practice=readPractice(state)??{version:1};
 const collection=practiceManifest.collections.find(c=>c.collectionId===input.window?.windowId);
 if(!collection||!resolveCoreWindowEligibility({windowId:input.window.windowId,environmentIdentity:input.environmentIdentity,journey:input.journey,manifestReview:practiceManifest,collectionReview:collection,itemReviews:practiceManifest.items.filter(i=>i.collections.includes(collection.collectionId)),variantReview:collection.variantReview}).mayRender)throw new PracticeError('ineligible');
 if(input.contentVersion!==practiceManifest.contentVersion)throw new PracticeError('content-version');
 const actual=evaluateWindows(input.schedule,input.nowInstant).find(w=>w.windowId===input.window.windowId);
 if(!actual||actual.status!=='active'||Object.keys(actual).some(k=>actual[k as keyof WindowInstance]!==input.window[k as keyof WindowInstance]))throw new PracticeError('window');
 const key=actual.localDate+'|'+actual.windowId;
 const existing=practice.windows?.[key];
 if(existing!==undefined){if(!validRecord(existing)||existing.localDate!==actual.localDate||existing.windowId!==actual.windowId)throw new PracticeError('record-conflict');return state;}
 const prefs=practice.preferences?.[actual.windowId];
 if(prefs?.enabled!==true)throw new PracticeError('ineligible');
 const intentionId=typeof prefs.linkedIntentionId==='string'&&state.habits.some(h=>h.id===prefs.linkedIntentionId)?prefs.linkedIntentionId:undefined;
 const wroteLog=input.updateIntention!==false&&!!intentionId&&state.logs[actual.localDate]?.[intentionId]!=='done';
 const record:PracticeRecord={localDate:actual.localDate,windowId:actual.windowId,windowDefinitionVersion:actual.definitionVersion,contentVersion:input.contentVersion,scope:'collection',...(intentionId?{link:{intentionId,wroteLog}}:{})};
 const next=writePractice(state,{...practice,windows:{...practice.windows,[key]:record}});
 return wroteLog?{...next,logs:{...state.logs,[actual.localDate]:{...state.logs[actual.localDate],[intentionId!]:'done'}}}:next;
}
/** Caller supplies the authenticated owner context; no credentials or owner IDs are persisted in practice JSON. */
export function undoPractice(state:TrackerState,key:string,owner:OwnerContext):TrackerState {
 assertOwner(owner);const practice=readPractice(state);if(!practice?.windows||!Object.prototype.hasOwnProperty.call(practice.windows,key))return state;
 const windows={...practice.windows};delete windows[key];const next={...practice};if(Object.keys(windows).length)next.windows=windows;else delete next.windows;
 return writePractice(state,next);
}
