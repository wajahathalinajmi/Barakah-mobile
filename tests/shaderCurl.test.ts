import {shouldCommit,curlConfig} from '../src/features/quran/immersive/curlConfig';
describe('shader curl release decisions',()=>{
 test('distance and projected velocity commit independently',()=>{expect(shouldCommit(.51,0)).toBe(true);expect(shouldCommit(.1,801)).toBe(true);expect(shouldCommit(.5,800)).toBe(false);});
 test('reverse release cancels a short drag',()=>expect(shouldCommit(.2,-1200)).toBe(false));
 test('cancel and nonfinite input never commit',()=>{expect(shouldCommit(.9,1000,true)).toBe(false);expect(shouldCommit(NaN,1000)).toBe(false);expect(shouldCommit(.9,Infinity)).toBe(false);});
 test('roll radius grows and settle clears the page',()=>{expect(curlConfig.radiusEnd).toBeGreaterThan(curlConfig.radiusStart);expect(curlConfig.releaseTravel).toBeGreaterThan(1);});
});
