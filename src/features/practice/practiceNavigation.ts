import type { WindowInstance, WindowScheduleInput } from './windows';
export const practiceRuleVersion=1;
// Ephemeral owner-bound context only; no new persistence, route owner ID or user content.
export type PracticeEntry={owner:string;window:WindowInstance;schedule:WindowScheduleInput};
const entries=new Map<string,PracticeEntry>();
export function practiceReference(w:WindowInstance):string {
 return ['practice-v1',w.windowId,w.localDate,w.definitionVersion,w.startInstant,w.endInstant,encodeURIComponent(w.timeZone)].join('|');
}
export function registerPracticeEntry(entry:PracticeEntry):string {
 const ref=practiceReference(entry.window);entries.clear();entries.set(ref,{...entry,schedule:{...entry.schedule,timings:{...entry.schedule.timings}}});return ref;
}
export function lookupPracticeEntry(ref:unknown,owner:string|null):PracticeEntry|undefined {
 if(typeof ref!=='string'||ref.length>900||!/^practice-v1\|(morning|evening)\|\d{4}-\d{2}-\d{2}\|1\|\d+\|\d+\|[^|]+$/.test(ref))return;
 // Expo Router decodes local query values after the linking layer. Canonicalize
 // only the issued timezone token; all identity fields and owner checks stay exact.
 let canonical:string;
 try{const fields=ref.split('|');fields[6]=encodeURIComponent(decodeURIComponent(fields[6]));canonical=fields.join('|');}catch{return;}
 const value=entries.get(canonical);return value&&value.owner===owner&&practiceReference(value.window)===canonical?value:undefined;
}
export function practiceDismissalId(w:WindowInstance):string {return 'journey-v1|practice|'+practiceReference(w);}
