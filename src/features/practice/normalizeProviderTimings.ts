import { isObject } from './records';
const anchors=['Fajr','Sunrise','Dhuhr','Asr','Sunset','Maghrib','Isha'] as const;
/** Provider syntax adapter only; invalid or absent anchors remain absent. */
export function normalizeProviderTimings(raw:Record<string,string>):Record<string,string>|null {
 if(!isObject(raw))return null;
 const result:Record<string,string>={};
 for(const name of anchors){const value=raw[name];if(typeof value!=='string')continue;
 const match=/^((?:[01]\d|2[0-3]):[0-5]\d)(?:[ \t]*\([^()\r\n]+\))?$/.exec(value);
 if(match)result[name]=match[1];}
 return Object.keys(result).length?result:null;
}
