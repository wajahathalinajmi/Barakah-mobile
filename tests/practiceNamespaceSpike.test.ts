jest.mock('../src/services/supabase',()=>({supabaseUrl:'https://offline-test.invalid',supabasePublicKey:'synthetic-public'}));
jest.mock('../src/services/localDatabase',()=>({readLocalState:jest.fn(),writeLocalState:jest.fn()}));
import { normalizeTrackerState } from '../src/types/tracker';
import { toSharedTrackerState } from '../src/services/trackerRepository';
test.each([1,99])('normalizer/shared conversion retain unknown root practice version %s untouched',version=>{
 const practice={version,preferences:{future:{keep:['x',7]}},windows:{'2026-11-09|morning':{unexpected:'retained'}},unknownFuture:{retain:true}};
 const before=JSON.stringify(practice);const normalized=normalizeTrackerState({practice});expect(normalized.practice).toEqual(practice);expect(toSharedTrackerState(normalized).practice).toEqual(practice);expect(JSON.stringify(practice)).toBe(before);
});
