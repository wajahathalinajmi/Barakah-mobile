import { countdown, dateInZone, nextPrayer, prayerInstant, fullHijriDate, hijriAdjustment } from '../src/features/home/homePresentation';
const day='2026-10-24';
const schedule={date:day,timezone:'Asia/Kolkata',timings:{Fajr:'05:22',Sunrise:'06:36',Dhuhr:'12:23',Asr:'15:43',Maghrib:'18:10',Isha:'19:19'}};
it('shows the actual upcoming Salah and countdown without treating sunrise as Salah',()=>{
 const now=Date.parse('2026-10-24T11:11:00Z'),next=nextPrayer(schedule,day,now)!;
 expect(next.name).toBe('Maghrib');expect(next.time).toBe('18:10');expect(countdown(next.at,now)).toBe('in 1h 29m 00s');
 expect(nextPrayer(schedule,day,Date.parse('2026-10-24T00:30:00Z'))?.name).toBe('Dhuhr');
});
it('switches at the prayer boundary and uses actual tomorrow data after Isha',()=>{
 expect(nextPrayer(schedule,day,prayerInstant(day,'18:10',schedule.timezone)! )?.current).toBe(true);
 const now=Date.parse('2026-10-24T15:00:00Z');expect(nextPrayer(schedule,day,now)).toBeNull();
 const next=nextPrayer(schedule,day,now,{...schedule,date:'2026-10-25'})!;expect(next.name).toBe('Fajr');expect(next.tomorrow).toBe(true);
 expect(nextPrayer(schedule,day,now,{...schedule,date:'2026-10-26'})).toBeNull();
});
it('does not invent data for history, invalid zones, missing metadata or invalid times',()=>{
 const now=Date.parse('2026-10-24T11:11:00Z');expect(nextPrayer(null,day,now)).toBeNull();
 expect(nextPrayer(schedule,'2026-10-23',now)).toBeNull();expect(nextPrayer({...schedule,timezone:'invalid'},day,now)).toBeNull();
 expect(nextPrayer({...schedule,timezone:undefined},day,now)).toBeNull();expect(prayerInstant(day,'99:99','UTC')).toBeNull();
});
it('handles zone midnight and declines DST gaps and ambiguous times',()=>{
 expect(dateInZone(Date.parse('2026-10-24T20:00:00Z'),'Asia/Kolkata')).toBe('2026-10-25');
 expect(prayerInstant('2026-03-08','02:30','America/New_York')).toBeNull();
 expect(prayerInstant('2026-11-01','01:30','America/New_York')).toBeNull();
 expect(prayerInstant('2026-11-01','03:30','America/New_York')).not.toBeNull();
});

it('ticks by seconds and retains NOW for precisely five minutes, excluding sunrise',()=>{
 const at=prayerInstant(day,'18:10',schedule.timezone)!;
 expect(countdown(at,at-1000)).toBe('in 0m 01s');expect(countdown(at,at-1)).toBe('in 0m 01s');
 expect(countdown(at,at)).toBe('NOW');expect(nextPrayer(schedule,day,at+299999)?.name).toBe('Maghrib');
 expect(nextPrayer(schedule,day,at+300000)?.name).toBe('Isha');expect(nextPrayer(schedule,day,at+300000)?.current).toBe(false);
 const sunrise=prayerInstant(day,'06:36',schedule.timezone)!;expect(nextPrayer(schedule,day,sunrise)?.name).toBe('Dhuhr');
 const isha=prayerInstant(day,'19:19',schedule.timezone)!;expect(nextPrayer(schedule,day,isha+299999)?.name).toBe('Isha');
 expect(nextPrayer(schedule,day,isha+300000)).toBeNull();
});
it('spells Hijri months fully and applies a bounded display-only adjustment across month/year boundaries',()=>{
 expect(fullHijriDate('2026-10-25')).toContain('Jumada al-Ula');
 expect(fullHijriDate('2026-10-25',1)).toBe(fullHijriDate('2026-10-26'));
 expect(fullHijriDate('2026-01-01',-1)).toBe(fullHijriDate('2025-12-31'));
 for(const invalid of [3,-3,NaN,Infinity,'1',null,1.5])expect(hijriAdjustment(invalid)).toBe(0);
 expect(fullHijriDate('invalid')).toBe('');expect(fullHijriDate('2026-02-31')).toBe('');
 expect(fullHijriDate('2026-10-25',99)).toBe(fullHijriDate('2026-10-25'));
});
