import { dateInZone, prayerInstant } from '../home/homePresentation';
import type { LocalWindow, Period, TimeContext } from './types';

export function shiftCalendarDay(day:string,amount:number):string {
  const date=new Date(`${day}T12:00:00Z`);date.setUTCDate(date.getUTCDate()+amount);return date.toISOString().slice(0,10);
}
export function collectTime(now:number,timeZone:string,selectedDate:string):TimeContext|null {
  if(!Number.isFinite(now)||typeof timeZone!=='string'||!timeZone)return null;
  try {
    const date=dateInZone(now,timeZone);if(selectedDate!==date)return null;
    const dayStart=prayerInstant(date,'00:00',timeZone),dayEnd=prayerInstant(shiftCalendarDay(date,1),'00:00',timeZone);
    if(dayStart===null||dayEnd===null||!(dayStart<=now&&now<dayEnd))return null;
    return {now,timeZone,date,dayStart,dayEnd};
  }catch{return null;}
}
const minute=(value:string):number|null=>typeof value==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)?Number(value.slice(0,2))*60+Number(value.slice(3)):null;
// A bad or overlapping configuration fails closed instead of picking an arbitrary window.
export function validWindows(windows:readonly LocalWindow[]):boolean {
  if(!Array.isArray(windows)||!windows.length||windows.length>16)return false;
  const occupied=new Set<number>(),ids=new Set<string>();
  for(const window of windows){
    if(!window||typeof window.id!=='string'||!window.id.trim()||window.id.length>80||ids.has(window.id))return false;
    ids.add(window.id);const start=minute(window.start),end=minute(window.end);
    if(start===null||end===null||start===end)return false;
    const duration=(end-start+1440)%1440;
    for(let offset=0;offset<duration;offset++){
      const slot=(start+offset)%1440;if(occupied.has(slot))return false;occupied.add(slot);
    }
  }
  return true;
}
export function activePeriod(time:TimeContext,windows:readonly LocalWindow[]):Period|null {
  if(!validWindows(windows))return null;
  for(const window of windows)for(const startDate of [time.date,shiftCalendarDay(time.date,-1)]){
    const endDate=window.end<=window.start?shiftCalendarDay(startDate,1):startDate;
    const start=prayerInstant(startDate,window.start,time.timeZone),end=prayerInstant(endDate,window.end,time.timeZone);
    if(start===null||end===null||start>=end||time.now<start||time.now>=end)continue;
    // IDs and daily evidence reset at local midnight, including overnight app windows.
    return {key:[time.date,startDate,window.id,window.start,window.end].map(encodeURIComponent).join(':'),start:Math.max(start,time.dayStart),end:Math.min(end,time.dayEnd),startDate};
  }
  return null;
}
