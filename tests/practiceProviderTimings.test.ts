import { normalizeProviderTimings } from '../src/features/practice/normalizeProviderTimings';
import { evaluateWindows } from '../src/features/practice/windows';
test.each(['05:12','05:12 (IST)','05:12(IST)','05:12   (IST)','05:12\t(IST)'])('accepts exact allowed syntax %s',value=>expect(normalizeProviderTimings({Fajr:value})).toEqual({Fajr:'05:12'}));
test.each(['','5:12','25:12','05:60',' 05:12','05:12 ','05:12 IST','05:12 (IST) (X)','05:12 ()','05:12 (IST) ','05:12\n(IST)','05:12 ((IST))'])('malformed anchor absent: %s',value=>expect(normalizeProviderTimings({Fajr:value,Isha:'20:00'})).toEqual({Isha:'20:00'}));
test('missing Sunset retains Maghrib as-is, evaluates proxy; immutable',()=>{
 const raw={Fajr:'05:00 (X)',Sunrise:'07:00',Dhuhr:'12:00',Asr:'15:00',Maghrib:'18:00',Isha:'20:00'},before=JSON.stringify(raw);const timings=normalizeProviderTimings(raw)!;expect(timings).not.toHaveProperty('Sunset');expect(timings.Maghrib).toBe('18:00');expect(evaluateWindows({timings,timezone:'Asia/Kolkata',requestedDate:'2026-11-09'},Date.parse('2026-11-09T16:00:00+05:30')).find(w=>w.windowId==='evening')?.timingBasis).toBe('maghrib-proxy');expect(JSON.stringify(raw)).toBe(before);
});
test('empty or invalid provider object gives null',()=>{expect(normalizeProviderTimings({})).toBeNull();expect(normalizeProviderTimings(null as never)).toBeNull();expect(normalizeProviderTimings([] as never)).toBeNull();});
