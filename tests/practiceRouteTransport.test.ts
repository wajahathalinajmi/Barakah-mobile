import {evaluateWindows} from '../src/features/practice/windows';
import {registerPracticeEntry,lookupPracticeEntry} from '../src/features/practice/practiceNavigation';
test('the issued reference survives the routing hook decoding an already decoded query parameter',()=>{
 const schedule={requestedDate:'2026-11-09',timezone:'Australia/Perth',timings:{Fajr:'03:42',Sunrise:'05:13',Dhuhr:'12:00',Asr:'15:40',Sunset:'18:48',Maghrib:'18:48',Isha:'20:14'}};
 const window=evaluateWindows(schedule,Date.parse('2026-11-09T17:00:00+08:00')).find(w=>w.windowId==='evening')!;
 const ref=registerPracticeEntry({owner:'synthetic',window,schedule});
 expect(lookupPracticeEntry(decodeURIComponent(ref),'synthetic')?.window.windowId).toBe('evening');
 expect(lookupPracticeEntry(decodeURIComponent(ref),'other')).toBeUndefined();
 expect(lookupPracticeEntry(decodeURIComponent(ref)+'x','synthetic')).toBeUndefined();
});
