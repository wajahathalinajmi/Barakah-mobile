export type QuranSurah={number:number;name:string;englishName:string;englishNameTranslation:string;numberOfAyahs:number;revelationType:string};
export type QuranAyah={number:number;numberInSurah:number;text:string;juz:number;page:number;audio?:string;translation?:string;surah?:QuranSurah;surahId?:number};
type Chapter=QuranSurah&{ayahs:QuranAyah[];edition?:{identifier?:string}};
const API='https://api.alquran.cloud/v1';
export async function quranJson<T>(url:string,signal?:AbortSignal):Promise<T>{
 const controller=new AbortController();const abort=()=>controller.abort();if(signal?.aborted)controller.abort();else signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,20000);
 try{const response=await fetch(url,{signal:controller.signal});if(!response.ok)throw Error(`Content request failed (${response.status}).`);const body=await response.json();if(body.code!==200||body.data==null)throw Error('The Quran source returned incomplete content.');return body.data as T;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
function chapter(value:Chapter,id:number,edition?:string){
 if(value?.edition?.identifier&&value.edition.identifier!==edition)throw Error('The Quran source returned an unexpected edition.');
 if(!value||value.number!==id||!Array.isArray(value.ayahs)||value.ayahs.length===0)throw Error('The Quran source returned a different or incomplete surah.');
 const seen=new Set<number>();for(const [i,a] of value.ayahs.entries()){if(a.numberInSurah!==i+1||typeof a.text!=='string'||!a.text.trim()||seen.has(a.numberInSurah))throw Error('The Quran source returned invalid ayah alignment.');seen.add(a.numberInSurah);}return value;
}
export async function loadReading(id:number,colored:boolean,signal:AbortSignal){
 const arabicRequest=quranJson<Chapter>(`${API}/surah/${id}/${colored?'quran-tajweed':'quran-uthmani'}`,signal);
 const meaningRequest=quranJson<Chapter>(`${API}/surah/${id}/en.sahih`,signal);
 const [ar,en]=await Promise.allSettled([arabicRequest,meaningRequest]);
 if(signal.aborted)throw Error('Request cancelled.');if(ar.status==='rejected')throw ar.reason;
 const arabic=chapter(ar.value,id,colored?'quran-tajweed':'quran-uthmani');let meaning:Chapter|undefined;
 if(en.status==='fulfilled'){try{meaning=chapter(en.value,id,'en.sahih');if(meaning.ayahs.length!==arabic.ayahs.length)meaning=undefined;}catch{meaning=undefined;}}
 const translations=new Map(meaning?.ayahs.map(a=>[a.numberInSurah,a.text]));
 return {surah:arabic,verses:arabic.ayahs.map(a=>({...a,surahId:id,translation:translations.get(a.numberInSurah)})),warning:meaning?'':'English meaning is unavailable. Arabic text remains available; retry to load the meaning.'};
}
export async function loadRecitation(id:number,signal:AbortSignal){
 const value=chapter(await quranJson<Chapter>(`${API}/surah/${id}/ar.alafasy`,signal),id,'ar.alafasy');
 const audio:Record<number,string>={};for(const a of value.ayahs){if(a.audio&&/^https:\/\//.test(a.audio))audio[a.numberInSurah]=a.audio;}return audio;
}

export async function loadJuzStart(juz:number,signal:AbortSignal){
 if(!Number.isInteger(juz)||juz<1||juz>30)throw Error('Choose a Juz from 1 to 30.');
 const value=await quranJson<{number:number;edition?:{identifier?:string};ayahs:QuranAyah[]}>(`${API}/juz/${juz}/quran-uthmani?offset=0&limit=1`,signal);
 const first=value?.ayahs?.[0];if(value.number!==juz||value.edition?.identifier!=='quran-uthmani'||!first||first.juz!==juz||!Number.isInteger(first.page)||first.page<1||first.page>604||!first.surah||!Number.isInteger(first.surah.number)||first.surah.number<1||first.surah.number>114||!Number.isInteger(first.numberInSurah)||first.numberInSurah<1)throw Error('The source did not return valid Juz navigation metadata.');return first;
}

export const quranReciters = [
  { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary' },
  { id: 'ar.abdurrahmaansudais', name: 'Abdurrahman Al-Sudais' },
] as const;
export type QuranReciter = typeof quranReciters[number]['id'];

export async function loadAyahRecitation(surah: number, ayah: number, edition: QuranReciter, signal: AbortSignal) {
  const result = await quranJson<QuranAyah & { edition?: { identifier?: string } }>(
    `${API}/ayah/${surah}:${ayah}/${edition}`, signal,
  );
  if (result.surah?.number !== surah || result.numberInSurah !== ayah || result.edition?.identifier !== edition
      || !result.audio || !/^https:\/\//i.test(result.audio)) {
    throw Error('The source did not return the selected ayah and reciter.');
  }
  return result.audio;
}

export async function loadTransliteration(id: number, signal: AbortSignal) {
  const edition = 'en.transliteration';
  const value = chapter(await quranJson<Chapter>(`${API}/surah/${id}/${edition}`, signal), id, edition);
  if (value.edition?.identifier !== edition) throw Error('The transliteration source could not be identified.');
  return Object.fromEntries(value.ayahs.map(ayah => [ayah.numberInSurah, ayah.text]));
}
