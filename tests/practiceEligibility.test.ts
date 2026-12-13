import { practiceEnvironment, resolvePracticeEligibility, type PracticeEligibilityInput } from '../src/features/practice/eligibility';
import { practiceManifest } from '../src/features/practice/manifest';
import type { Review } from '../src/features/practice/types';
const draft:Review={review:'draft',reviewNote:''};
// Synthetic validator fixture only; no bundled content is approved by these tests.
const approved:Review={review:'approved',reviewNote:'TEST ONLY',reviewerName:'TEST-ONLY fixture, not an approval',reviewDate:'2026-11-09'};
const fixture=():PracticeEligibilityInput=>({environmentIdentity:'com.barakah.spiritualtracker.cloudqa',journey:{eligible:true,spiritualJourneyEnabled:true},manifestReview:draft,collectionReview:draft,itemReviews:[draft],timingReview:draft,variantReview:'unresolved'});
test.each(['com.barakah.spiritualtracker.cloudqa','com.barakah.spiritualtracker.staging'])('existing staging identity permits draft only with required label: %s',id=>{
 expect(resolvePracticeEligibility({...fixture(),environmentIdentity:id})).toEqual({mayRender:true,requiresDraftLabel:true});
});
test.each(['manifestReview','collectionReview','timingReview','itemReviews'])('production rejects draft at every boundary: %s',key=>{
 const i:PracticeEligibilityInput={...fixture(),environmentIdentity:'com.barakah.spiritualtracker',manifestReview:approved,collectionReview:approved,timingReview:approved,itemReviews:[approved],variantReview:'reviewed-none'};
 const changed={...i,[key]:key==='itemReviews'?[approved,draft]:draft};
 expect(resolvePracticeEligibility(changed)).toEqual({mayRender:false,requiresDraftLabel:false});
});
test('production permits only fully approved review inputs and resolved variant review',()=>{
 const i:PracticeEligibilityInput={...fixture(),environmentIdentity:'com.barakah.spiritualtracker',manifestReview:approved,collectionReview:approved,timingReview:approved,itemReviews:[approved],variantReview:'reviewed-none'};
 expect(resolvePracticeEligibility(i)).toEqual({mayRender:true,requiresDraftLabel:false});
 expect(resolvePracticeEligibility({...i,variantReview:'unresolved'}).mayRender).toBe(false);
});
test.each([undefined,null,'','com.barakah.spiritualtracker.production','com.barakah.spiritualtracker.cloudqa.evil'])('unknown identity fails closed: %p',id=>{
 expect(practiceEnvironment(id)).toBe('unknown');expect(resolvePracticeEligibility({...fixture(),environmentIdentity:id}).mayRender).toBe(false);
});
test.each([{eligible:false,spiritualJourneyEnabled:false},{eligible:true,spiritualJourneyEnabled:false},{eligible:false,spiritualJourneyEnabled:true}])('Journey denial cannot be bypassed: %p',journey=>{
 expect(resolvePracticeEligibility({...fixture(),journey}).mayRender).toBe(false);
});
test('malformed approval metadata and absent item reviews fail closed even in staging',()=>{
 const bad={review:'approved',reviewNote:''} as Review;
 expect(resolvePracticeEligibility({...fixture(),timingReview:bad}).mayRender).toBe(false);
 expect(resolvePracticeEligibility({...fixture(),itemReviews:[]}).mayRender).toBe(false);
});
test('pure repeated resolution never upgrades or mutates review/flag inputs',()=>{
 const i=fixture(),before=JSON.stringify(i);Object.freeze(i);
 expect(resolvePracticeEligibility(i)).toEqual(resolvePracticeEligibility(i));expect(JSON.stringify(i)).toBe(before);expect(practiceManifest.review).toBe('draft');
});
test('current bundled manifest cannot render in production regardless of enabled Journey',()=>{
 expect(resolvePracticeEligibility({...fixture(),environmentIdentity:'com.barakah.spiritualtracker',manifestReview:practiceManifest,collectionReview:practiceManifest.collections[0],itemReviews:practiceManifest.items}).mayRender).toBe(false);
});
