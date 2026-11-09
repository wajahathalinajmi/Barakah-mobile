import { fetchPrayerTimes } from '../src/services/prayerTimes';
import { normalizeProviderTimings } from '../src/features/practice/normalizeProviderTimings';
import { evaluateWindows } from '../src/features/practice/windows';
test('existing service accepts/returns annotated strings without normalization; strict evaluator gap closed only by explicit adapter',async()=>{
 const timings={Fajr:'05:00 (IST)',Sunrise:'07:00 (IST)',Dhuhr:'12:00 (IST)',Asr:'15:00 (IST)',Sunset:'18:00 (IST)',Maghrib:'18:00 (IST)',Isha:'20:00 (IST)'};
 const request=jest.spyOn(globalThis,'fetch').mockResolvedValue({ok:true,json:async()=>({code:200,data:{timings,meta:{timezone:'Asia/Kolkata',method:{name:'Synthetic method fixture'}}}})} as Response);
 try{const schedule=await fetchPrayerTimes('2026-11-09','Synthetic city','Synthetic country',3);expect(schedule.timings).toEqual(timings);expect(evaluateWindows({timings:schedule.timings,timezone:schedule.timezone!,requestedDate:schedule.date!},Date.parse('2026-11-09T12:00:00+05:30'))).toEqual([]);expect(evaluateWindows({timings:normalizeProviderTimings(schedule.timings)!,timezone:schedule.timezone!,requestedDate:schedule.date!},Date.parse('2026-11-09T12:00:00+05:30'))).toHaveLength(2);expect(request).toHaveBeenCalledTimes(1);}finally{request.mockRestore();}
});
