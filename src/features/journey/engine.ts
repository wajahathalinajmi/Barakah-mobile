import { collectJourneyContext } from './selectors';
import { collectCandidates } from './rules';
import type { JourneyContext, JourneyInput, JourneyResult, Recommendation } from './types';

function suppressed(context:JourneyContext,recommendation:Recommendation):boolean {
  const {activity,targetKey,periodKey,id}=recommendation;
  if(activity!=='prayer'&&(context.linkedCompleted.includes(activity)||context.completions.some(marker=>marker.activity===activity&&(marker.targetKey===undefined||marker.targetKey===targetKey)&&(marker.periodKey===undefined||marker.periodKey===periodKey))))return true;
  return context.dismissals.some(marker=>marker.recommendationId===id&&context.time.now<Math.min(marker.expiresAt,recommendation.expiresAt));
}
export function recommend(input:JourneyInput):JourneyResult {
  const context=collectJourneyContext(input);if(!context)return {recommendations:[],primary:null};
  const eligible=collectCandidates(context).filter(rec=>rec.validFrom<=context.time.now&&context.time.now<rec.expiresAt&&!suppressed(context,rec));
  // Rule IDs break equal-priority ties. Counter order already reflects validated
  // interaction evidence or stable ID fallback, never history array order.
  const counterOrder=new Map(context.counters.map((counter,i)=>[counter.id,i]));
  const recommendations=eligible.sort((a,b)=>b.priority-a.priority||(a.activity==='dhikr'&&b.activity==='dhikr'?(counterOrder.get(a.targetKey)??0)-(counterOrder.get(b.targetKey)??0):0)||(a.id<b.id?-1:a.id>b.id?1:0));
  return {recommendations,primary:recommendations[0]??null};
}
export type { JourneyInput, JourneyResult, Recommendation, JourneyContext, JourneyPreferences, Destination } from './types';
