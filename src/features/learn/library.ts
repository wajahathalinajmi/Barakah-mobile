export { adhkar, routine, type Adhkar } from './adhkarLibrary';
import propheticSource from '../../../assets/data/prophetic-adhkar.json';
import duaSource from '../../../assets/data/open-dua-0.0.4.json';
export type DhikrMode = 'morning' | 'evening' | 'prophetic';
export type Reference = string | { name?: string; title?: string; reference?: string; url?: string };
export type DuaText = { arabic?: string; translation?: string; transliteration?: string; references?: Reference[] };
type Recording = { url: string };
type Recitation = { dua?: DuaText; times?: number; count?: number; repeat?: number; recordings?: Recording[] };
export type DuaStep = { type?: string; arabic?: string; text?: string; times?: number; count?: number; repeat?: number; recordings?: Recording[]; items?: Recitation[]; steps?: DuaStep[] };
export type DuaEntry = { id: string; title: string; chapterId: string; sourceReference?: string; references?: Reference[]; steps?: DuaStep[]; variations?: { condition?: string; label?: string; steps?: DuaStep[] }[] };
export type Prophet = { id: string; name: string; items: { ayah: string }[]; hadith?: { arabic: string; meaning: string; source: string; url: string; note?: string }[] };
export const prophets = propheticSource.groups as Prophet[];
export const duaLibrary = duaSource as { chapters: { id: string; title: string; number: number; entryCount: number }[]; entries: DuaEntry[] };
export const books = [
  { title: 'Sahih al-Bukhari', detail: 'A foundational collection of the Prophet’s teachings', mark: 'ب', url: 'https://sunnah.com/bukhari' },
  { title: 'Sahih Muslim', detail: 'A major collection of rigorously transmitted hadith', mark: 'م', url: 'https://sunnah.com/muslim' },
  { title: 'Jamiʿ at-Tirmidhi', detail: 'Hadith with chapter headings and grading notes', mark: 'ت', url: 'https://sunnah.com/tirmidhi' },
];
export function recitations(entry: DuaEntry) {
  return (entry.variations ?? []).flatMap(variation => (variation.steps ?? []).flatMap(step => (step.items ?? [])
    .filter(item => item.dua && (item.dua.arabic || item.dua.translation))
    .map(item => ({ dua: item.dua!, count: item.times || item.count || item.repeat || step.times || step.count || step.repeat,
      condition: variation.condition || variation.label || 'Recitation', recordings: item.recordings || step.recordings || [] }))));
}
export function searchDuas(query: string) {
  const text = query.trim().toLocaleLowerCase();
  return text ? duaLibrary.entries.filter(entry => JSON.stringify(entry).toLocaleLowerCase().includes(text)) : [];
}
export function referenceLabel(ref: Reference) { return typeof ref === 'string' ? ref : ref.title || ref.name || ref.reference || ref.url || ''; }
export async function loadProphetAyah(key: string, signal?: AbortSignal) {
  const response = await fetch(`https://api.alquran.cloud/v1/ayah/${key}/editions/quran-uthmani,en.sahih`, { signal });
  if (!response.ok) throw new Error('Could not load the cited ayah. Please try again.');
  const payload = await response.json();
  const rows = payload.data as { text: string; numberInSurah: number; surah: { number: number }; edition: { identifier: string } }[];
  const arabic = rows?.find(row => row.edition?.identifier === 'quran-uthmani');
  const english = rows?.find(row => row.edition?.identifier === 'en.sahih');
  if (!arabic || !english || `${arabic.surah.number}:${arabic.numberInSurah}` !== key || `${english.surah.number}:${english.numberInSurah}` !== key) throw new Error('The source returned an unexpected ayah reference.');
  return { arabic: arabic.text, meaning: english.text };
}

export type EntrySegment = { kind:'recitation'|'guidance'; dua:DuaText; count?:number; condition:string; recordings:Recording[]; index:number };
export function entrySegments(entry:DuaEntry):EntrySegment[] {
  // Existing flat recitation indices are bookmark identities already shared with
  // the website. Keep them stable when restoring omitted instructions/repeats.
  const legacy=recitations(entry);const indices=new Map(legacy.map((item,index)=>[item.dua,index]));let next=legacy.length;let guidanceIndex=0;const output:EntrySegment[]=[];
  function walk(steps:DuaStep[],condition:string,inherited?:number){for(const step of steps){const count=step.times||step.count||step.repeat||inherited;
    if(step.arabic||step.text)output.push({kind:'guidance',dua:{arabic:step.arabic,translation:step.text},count,condition:step.type==='narration'?'Source narration':'Source guidance',recordings:[],index:guidanceIndex++});
    for(const item of step.items??[]){if(!item.dua||(!item.dua.arabic&&!item.dua.translation))continue;let index=indices.get(item.dua);if(index===undefined){index=next++;indices.set(item.dua,index);}output.push({kind:'recitation',dua:item.dua,count:item.times||item.count||item.repeat||count,condition,recordings:item.recordings||step.recordings||[],index});}
    if(step.steps)walk(step.steps,condition,count);
  }}
  walk(entry.steps??[],'Recitation');for(const variation of entry.variations??[])walk(variation.steps??[],variation.condition||variation.label||'Recitation');return output;
}
