// Shared existing Al Quran Cloud chapter endpoint; no new content provider.
export type QuranChapter = {number:number;name:string;englishName:string;englishNameTranslation:string;numberOfAyahs:number;revelationType:string};
let cached:QuranChapter[]|null=null;
export function cachedQuranChapters(){return cached;}
export async function fetchQuranChapters(signal?:AbortSignal):Promise<QuranChapter[]> {
 if(cached)return cached;
 const response=await fetch('https://api.alquran.cloud/v1/surah',{signal});
 if(!response.ok)throw new Error('The surah list is unavailable.');
 const body=await response.json();
 if(body.code!==200||!Array.isArray(body.data)||body.data.length!==114||new Set(body.data.map((c:QuranChapter)=>c.number)).size!==114||!body.data.every((c:QuranChapter)=>Number.isInteger(c.number)&&c.number>=1&&c.number<=114&&Number.isInteger(c.numberOfAyahs)&&c.numberOfAyahs>0&&c.numberOfAyahs<=286&&typeof c.englishName==='string'&&c.englishName.trim()&&typeof c.name==='string'&&typeof c.englishNameTranslation==='string'&&typeof c.revelationType==='string'))throw new Error('The surah list is incomplete.');
 if(signal?.aborted)throw new Error('Chapter request cancelled');
 cached=body.data;return cached!;
}
