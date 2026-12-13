import { coreWindowDefinitions, windowTimingReview } from '../src/features/practice/windowDefinitions';
import { resolveCoreWindowEligibility, type CoreWindowEligibilityInput } from '../src/features/practice/eligibility';
import type { Review } from '../src/features/practice/types';
// Synthetic metadata validates the gate only; no real content or timing approval is assigned.
const approved:Review={review:'approved',reviewNote:'TEST ONLY',reviewerName:'TEST-ONLY fixture, not an approval',reviewDate:'2026-11-09'};
const input=(windowId:'morning'|'evening'):CoreWindowEligibilityInput=>({windowId,environmentIdentity:'com.barakah.spiritualtracker',journey:{eligible:true,spiritualJourneyEnabled:true},manifestReview:approved,collectionReview:approved,itemReviews:[approved],variantReview:'reviewed-none'});
test.each(['morning','evening'] as const)('production denies actual draft timing definition for %s',window=>{
 expect(windowTimingReview(window)?.review).toBe('draft');
 expect(resolveCoreWindowEligibility(input(window))).toEqual({mayRender:false,requiresDraftLabel:false});
});
test.each(['morning','evening'] as const)('staging requires draft label from actual definition for %s',window=>{
 expect(resolveCoreWindowEligibility({...input(window),environmentIdentity:'com.barakah.spiritualtracker.cloudqa'})).toEqual({mayRender:true,requiresDraftLabel:true});
});
test('caller-supplied approved timing metadata cannot replace the static draft review',()=>{
 const forged={...input('morning'),timingReview:approved};
 expect(resolveCoreWindowEligibility(forged).mayRender).toBe(false);
});
test('unknown window and disabled Journey fail closed',()=>{
 expect(resolveCoreWindowEligibility({...input('morning'),windowId:'before-sleep'} as unknown as CoreWindowEligibilityInput).mayRender).toBe(false);
 expect(resolveCoreWindowEligibility({...input('morning'),environmentIdentity:'com.barakah.spiritualtracker.staging',journey:{eligible:true,spiritualJourneyEnabled:false}}).mayRender).toBe(false);
});
test('static anchor data remains exactly core-only/draft, without approval identities',()=>{
 expect(coreWindowDefinitions.map(d=>({windowId:d.windowId,definitionVersion:d.definitionVersion,collection:d.collection,anchors:d.anchors,review:d.review,reviewNote:d.reviewNote,extended:d.extended}))).toEqual([
 {windowId:'morning',definitionVersion:1,collection:'morning',anchors:{start:'Fajr',end:'Sunrise'},review:'draft',reviewNote:'',extended:{endpoint:'unset',enabled:false}},
 {windowId:'evening',definitionVersion:1,collection:'evening',anchors:{start:'Asr',end:'Sunset'},review:'draft',reviewNote:'',extended:{endpoint:'unset',enabled:false}},
 ]);
 for(const d of coreWindowDefinitions){expect(d).not.toHaveProperty('reviewerName');expect(d).not.toHaveProperty('reviewDate');}
});
