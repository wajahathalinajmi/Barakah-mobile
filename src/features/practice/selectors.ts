import type { TrackerState } from '../../types/tracker';
import type { WindowInstance } from './windows';
import { readPractice, validRecord } from './records';
export type PracticeWindowState='not-started'|'confirmed'|'passed'|'unavailable';
export function selectPracticeWindowState(state:Pick<TrackerState,'practice'>,window:WindowInstance|undefined,eligible:boolean):PracticeWindowState {
 if(!window||!eligible)return 'unavailable';
 try{const record=readPractice(state)?.windows?.[window.localDate+'|'+window.windowId];
 if(record!==undefined){if(!validRecord(record)||record.localDate!==window.localDate||record.windowId!==window.windowId||record.windowDefinitionVersion!==window.definitionVersion)return 'unavailable';return 'confirmed';}
 return window.status==='ended'?'passed':window.status==='active'?'not-started':'unavailable';}catch{return 'unavailable';}
}
