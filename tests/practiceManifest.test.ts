import data from '../src/features/practice/morning-evening.manifest.json';
import source from '../assets/data/morning-evening-adhkar-en.json';
import { parseManifest, practiceManifest, isReview } from '../src/features/practice/manifest';
import type { Review } from '../src/features/practice/types';
const clone=()=>JSON.parse(JSON.stringify(data));
test('exact Phase 0 keys, source order and 26/24 memberships remain explicit',()=>{
 expect(practiceManifest.items).toHaveLength(34);
 expect(practiceManifest.collections.map(c=>[c.collectionId,c.itemKeys.length])).toEqual([['morning',26],['evening',24]]);
 practiceManifest.items.forEach((item,i)=>{
  expect(item.itemKey).toBe(`seen-me-item-${String(i+1).padStart(4,'0')}`);
  const row=source[i];expect(item.sourceRecordOrder).toBe(row.order);
  expect(item.sourceReference).toBe(row.source);
  expect(item.collections).toEqual(['morning','evening'].filter(c=>row.type===0||row.type===(c==='morning'?1:2)));
  expect(item.legacyAliases).toEqual(Object.fromEntries(item.collections.map(c=>[c,`${c}-${row.order}`])));
 });
});
test('all manifest and collection/item reviews are draft; variants explicitly unresolved',()=>{
 expect(data.manifestSchemaVersion).toBe(1);expect(data.contentVersion).toBe('seen-me-1');
 for(const r of [data,...data.collections,...data.items]){expect(r.review).toBe('draft');expect(r).not.toHaveProperty('reviewerName');expect(r).not.toHaveProperty('reviewDate');}
 expect(data.variantReview).toBe('unresolved');expect(data.collections.every(c=>c.variantReview==='unresolved')).toBe(true);
 expect(data.variantGroups).toEqual([]);expect(data.items.every(i=>i.variantGroup===null)).toBe(true);
});
test('published module is deeply frozen and parsing round-trips current static metadata',()=>{
 expect(parseManifest(clone())).toEqual(practiceManifest);expect(Object.isFrozen(practiceManifest)).toBe(true);expect(Object.isFrozen(practiceManifest.items[0].legacyAliases)).toBe(true);
});
test.each(['', ' ', undefined])('approved reviewer name must be non-empty: %p',name=>{
 expect(isReview({review:'approved',reviewNote:'test only',reviewerName:name,reviewDate:'2026-11-09'})).toBe(false);
});
test.each(['',' ','2026-02-30','not-a-date',undefined])('approved date must be present and a valid ISO calendar date: %p',date=>{
 expect(isReview({review:'approved',reviewNote:'test only',reviewerName:'TEST-ONLY fixture, not an approval',reviewDate:date})).toBe(false);
});
test('valid synthetic review metadata passes schema, without approving bundled content',()=>{
 expect(isReview({review:'approved',reviewNote:'TEST ONLY',reviewerName:'TEST-ONLY fixture, not an approval',reviewDate:'2026-11-09'})).toBe(true);
 expect(data.review).toBe('draft');
 // @ts-expect-error approved reviews require reviewer identity and date at type level too.
 const missing:Review={review:'approved',reviewNote:''};void missing;
});
test.each(['manifest','collection','item'])('approval metadata enforced at every manifest level: %s',level=>{
 const d=clone();const r=level==='manifest'?d:level==='collection'?d.collections[0]:d.items[0];r.review='approved';expect(()=>parseManifest(d)).toThrow();
});
test.each(['duplicate-key','duplicate-alias','changed-membership','unknown-group','unknown-version','invalid-review'])('reject unsafe manifest shape: %s',kind=>{
 const d=clone();
 if(kind==='duplicate-key')d.items[1].itemKey=d.items[0].itemKey;
 if(kind==='duplicate-alias')d.items[1].legacyAliases.morning=d.items[0].legacyAliases.morning;
 if(kind==='changed-membership')d.collections[0].itemKeys.pop();
 if(kind==='unknown-group')d.items[0].variantGroup='TEST-ONLY unresolved group';
 if(kind==='unknown-version')d.manifestSchemaVersion=99;
 if(kind==='invalid-review')d.items[0].review='verified';
 expect(()=>parseManifest(d)).toThrow();
});
