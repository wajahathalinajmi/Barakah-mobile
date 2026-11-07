import { activePeriod, collectTime, shiftCalendarDay, validWindows } from '../src/features/journey/timeContext';
import { prayerInstant } from '../src/features/home/homePresentation';
import { day,zone } from './journeyFixtures';
const at=(clock:string,date=day,tz=zone)=>prayerInstant(date,clock,tz)!;
const window=[{id:'morning',start:'05:00',end:'11:00'}];

describe('journey time contracts',()=>{
 it.each(['04:59','11:00','23:00'])('excludes times outside the half-open morning window: %s',clock=>{expect(activePeriod(collectTime(at(clock),zone,day)!,window)).toBeNull();});
 it.each(['05:00','08:00','10:59'])('includes app-window time %s',clock=>{const time=collectTime(at(clock),zone,day)!;expect(activePeriod(time,window)).toMatchObject({start:at('05:00'),end:at('11:00'),startDate:day});});
 it('checks exact millisecond endpoints',()=>{expect(activePeriod(collectTime(at('11:00')-1,zone,day)!,window)).not.toBeNull();expect(activePeriod(collectTime(at('11:00'),zone,day)!,window)).toBeNull();});
 it('resolves local day rather than assuming UTC date',()=>{const now=Date.parse('2026-10-25T20:00:00Z');expect(collectTime(now,zone,'2026-10-26')?.date).toBe('2026-10-26');expect(collectTime(now,'UTC',day)?.date).toBe(day);expect(collectTime(now,zone,day)).toBeNull();});
 it.each(['invalid','', 'Mars/Olympus'])('rejects unusable timezone %s',tz=>{expect(collectTime(at('08:00'),tz,day)).toBeNull();});
 it.each([NaN,Infinity,-Infinity,1e100])('rejects invalid explicit clock %s',now=>{expect(collectTime(now,zone,day)).toBeNull();});
 it('rejects historical and future selected dates',()=>{expect(collectTime(at('08:00'),zone,'2026-10-24')).toBeNull();expect(collectTime(at('08:00'),zone,'2026-10-26')).toBeNull();});
 it('handles month, leap day and year shifts as calendar arithmetic',()=>{expect(shiftCalendarDay('2026-01-01',-1)).toBe('2025-12-31');expect(shiftCalendarDay('2024-03-01',-1)).toBe('2024-02-29');expect(shiftCalendarDay('2026-10-31',1)).toBe('2026-11-01');});
 it.each([
  [{id:'x',start:'05:00',end:'05:00'}],
  [{id:'x',start:'25:00',end:'11:00'}],
  [{id:'x',start:'5:00',end:'11:00'}],
  [{id:'',start:'05:00',end:'11:00'}],
  [{id:'x',start:'05:00',end:'11:00'},{id:'x',start:'12:00',end:'13:00'}],
  [{id:'x',start:'05:00',end:'11:00'},{id:'y',start:'10:00',end:'12:00'}],
  [{id:'x',start:'22:00',end:'02:00'},{id:'y',start:'01:00',end:'03:00'}],
 ].map(windows=>[windows] as const))('fails closed for invalid/overlapping windows %#',windows=>{expect(validWindows(windows)).toBe(false);expect(activePeriod(collectTime(at('08:00'),zone,day)!,windows)).toBeNull();});
 it('accepts adjacent windows and respects an empty opt-out',()=>{expect(validWindows([{id:'x',start:'05:00',end:'08:00'},{id:'y',start:'08:00',end:'11:00'}])).toBe(true);expect(validWindows([])).toBe(false);});
 it('clips overnight validity at midnight and changes daily period identity',()=>{
  const windows=[{id:'night',start:'22:00',end:'02:00'}];
  const before=activePeriod(collectTime(at('23:59'),zone,day)!,windows)!;
  const after=activePeriod(collectTime(at('00:00','2026-10-26'),zone,'2026-10-26')!,windows)!;
  expect(before.end).toBe(after.start);expect(after.startDate).toBe(day);expect(after.end).toBe(at('02:00','2026-10-26'));expect(after.key).not.toBe(before.key);
 });
 it.each([['2026-03-08',23],['2026-11-01',25]] as const)('uses true DST day length on %s',(date,hours)=>{const time=collectTime(at('12:00',date,'America/New_York'),'America/New_York',date)!;expect(time.dayEnd-time.dayStart).toBe(hours*3600000);});
 it.each([['2026-03-08','01:30','02:30'],['2026-11-01','01:30','03:30']])('rejects nonexistent/ambiguous window boundaries %s',(date,start,end)=>{const time=collectTime(at('03:45',date,'America/New_York'),'America/New_York',date)!;expect(activePeriod(time,[{id:'dst',start,end}])).toBeNull();});
});

