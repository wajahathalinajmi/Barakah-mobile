import { resolveJourneyFlag, type FlagSession } from '../../config/featureFlags';
import { readJourney } from './preferences';
import { recommend } from './engine';
import type { JourneyInput, Recommendation } from './types';
export type HomeJourneyInput = Omit<JourneyInput,'preferences'|'ownerReady'|'dismissals'> & { session: FlagSession|null; ownerId:string|null; ready:boolean; developmentRuntime?:boolean };
export type HomeJourney = Readonly<Partial<Record<Recommendation['slot'],Recommendation>>>;
// Safe collector/presenter boundary: same resolver and inputs on both platforms.
export function homeJourney(input:HomeJourneyInput):HomeJourney {
 const read=readJourney(input.state.journey,input.now);
 if(!resolveJourneyFlag({session:input.session,ownerId:input.ownerId,ready:input.ready,now:input.now,optedIn:read.preferences.enabled,supported:read.supported,developmentRuntime:input.developmentRuntime}).spiritualJourneyEnabled)return {};
 try {
  const result=recommend({...input,ownerReady:true,preferences:read.preferences,dismissals:read.dismissals});
  const slots:Partial<Record<Recommendation['slot'],Recommendation>>={};
  for(const rec of result.recommendations)if(!slots[rec.slot])slots[rec.slot]=rec;
  return slots;
 }catch{return {};}
}
export function currentSuggestion(rec:Recommendation|undefined,now:number):boolean{return !!rec&&rec.validFrom<=now&&now<rec.expiresAt;}
export function dhikrCard(rec:Recommendation|undefined):{title:string;name?:string;action:string}|null {
 if(rec?.destination.kind==='adhkar')return {title:rec.destination.mode==='morning'?'Morning adhkar':'Evening adhkar',name:rec.destination.mode==='morning'?'Your morning routine':'Your evening routine',action:'Open'};
 return null;
}
