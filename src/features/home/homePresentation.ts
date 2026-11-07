// Display-only helpers. No recommendation rules or persistence.
export const timetableNames=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'] as const;
export type Schedule={timings:Record<string,string>;timezone?:string;date?:string};
export function dateInZone(now:number,zone?:string):string {
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(now));
 const get=(key:string)=>parts.find(p=>p.type===key)?.value;return `${get('year')}-${get('month')}-${get('day')}`;
}
export function prayerInstant(date:string,time:string,zone?:string):number|null {
 const match=/^(\d{2}):(\d{2})(?:\s.*)?$/.exec(time??'');
 if(!match||+match[1]>23||+match[2]>59||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const [y,m,d]=date.split('-').map(Number),target=Date.UTC(y,m-1,d,+match[1],+match[2]);
 const check=new Date(target);if(check.getUTCFullYear()!==y||check.getUTCMonth()!==m-1||check.getUTCDate()!==d)return null;
 try {
  const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const wall=(stamp:number)=>{const p=formatter.formatToParts(new Date(stamp));const n=(k:string)=>Number(p.find(v=>v.type===k)?.value);return Date.UTC(n('year'),n('month')-1,n('day'),n('hour'),n('minute'),n('second'));};
  const candidates=new Set<number>();
  for(const offset of [-36,0,36]){const sample=target+offset*3600000,candidate=target-(wall(sample)-sample);if(wall(candidate)===target)candidates.add(candidate);}
  return candidates.size===1?[...candidates][0]:null;
 }catch{return null;}
}
export function nextPrayer(schedule:Schedule|null,day:string,now:number,tomorrow?:Schedule|null) {
 if(!schedule?.timezone||(schedule.date&&schedule.date!==day))return null;
 try{if(dateInZone(now,schedule.timezone)!==day)return null;}catch{return null;}
 const candidates=timetableNames.filter(n=>n!=='Sunrise').flatMap(name=>{const at=prayerInstant(day,schedule.timings[name],schedule.timezone);return at!==null&&at>now-5*60000?[{name,at,time:schedule.timings[name].slice(0,5),tomorrow:false,current:at<=now}]:[];});
 if(!candidates.length&&tomorrow?.date&&tomorrow.timezone===schedule.timezone){const expected=new Date(`${day}T12:00:00Z`);expected.setUTCDate(expected.getUTCDate()+1);if(tomorrow.date===expected.toISOString().slice(0,10)){const at=prayerInstant(tomorrow.date,tomorrow.timings.Fajr,tomorrow.timezone);if(at!==null&&at>now)candidates.push({name:'Fajr',at,time:tomorrow.timings.Fajr.slice(0,5),tomorrow:true,current:false});}}
 return candidates.sort((a,b)=>a.at-b.at)[0]??null;
}
export function countdown(at:number,now:number):string {
 if(at<=now)return 'NOW';
 const seconds=Math.ceil((at-now)/1000),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60);
 return `in ${hours?`${hours}h `:''}${minutes}m ${String(seconds%60).padStart(2,'0')}s`;
}
// Display-only lunar adjustment; never changes prayer calculations or dated records.
export function hijriAdjustment(value:unknown):number{return typeof value==='number'&&Number.isInteger(value)&&Math.abs(value)<=2?value:0;}
const hijriMonths=['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Ula','Jumada al-Akhirah','Rajab','Shaʿban','Ramadan','Shawwal','Dhu al-Qiʿdah','Dhu al-Hijjah'];
export function fullHijriDate(day:string,adjustment:unknown=0):string {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return '';
 try {
  const date=new Date(`${day}T12:00:00Z`);if(date.toISOString().slice(0,10)!==day)return '';
  date.setUTCDate(date.getUTCDate()+hijriAdjustment(adjustment));
  const parts=new Intl.DateTimeFormat('en-GB-u-ca-islamic',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'}).formatToParts(date);
  const get=(type:string)=>parts.find(p=>p.type===type)?.value;const month=hijriMonths[Number(get('month'))-1];
  return month?`${get('day')} ${month} ${get('year')} AH`:'';
 }catch{return '';}
}
