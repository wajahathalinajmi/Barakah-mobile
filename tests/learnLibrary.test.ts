import { adhkar, books, duaLibrary, entrySegments, loadProphetAyah, recitations, routine, searchDuas } from '../src/features/learn/library';
describe('Learn sourced catalogue and navigation data',()=>{
  it('retains the complete bundled chapter and entry catalogue',()=>{expect(duaLibrary.chapters).toHaveLength(132);expect(duaLibrary.entries).toHaveLength(267);expect(new Set(duaLibrary.entries.map(x=>x.id)).size).toBe(267);for(const entry of duaLibrary.entries)expect(duaLibrary.chapters.some(c=>c.id===entry.chapterId)).toBe(true);});
  it('preserves exact Arabic, translation, count and source audio metadata',()=>{const entry=duaLibrary.entries[0];const item=recitations(entry)[0];expect(item.dua.arabic).toBe(entry.variations![0].steps![0].items![0].dua!.arabic);expect(item.dua.translation).toBeTruthy();expect(item.recordings[0].url).toMatch(/^https:\/\//);});
  it('matches the website morning and evening source classification',()=>{for(const mode of ['morning','evening'] as const){expect(routine(mode)).toEqual(adhkar.filter(item=>item.type===0||item.type===(mode==='morning'?1:2)));}expect(routine('prophetic')).toEqual([]);expect(routine('morning')).toHaveLength(26);});
  it('searches English and Arabic without dropping catalogue entries',()=>{expect(searchDuas('wake up').length).toBeGreaterThan(0);expect(searchDuas('الْحَمْدُ').length).toBeGreaterThan(0);expect(searchDuas('this-query-is-not-a-supplication')).toEqual([]);expect(searchDuas('')).toEqual([]);});
  it('keeps the correct collection marks and cited source URLs',()=>{expect(books.map(x=>x.mark)).toEqual(['ب','م','ت']);expect(books.map(x=>x.url)).toEqual(['https://sunnah.com/bukhari','https://sunnah.com/muslim','https://sunnah.com/tirmidhi']);});
});
describe('cited prophetic Quran requests',()=>{
  const original=globalThis.fetch;
  afterEach(()=>{globalThis.fetch=original;});
  const rows=[{text:'English fixture',surah:{number:7},numberInSurah:23,edition:{identifier:'en.sahih'}},{text:'Arabic fixture',surah:{number:7},numberInSurah:23,edition:{identifier:'quran-uthmani'}}];
  it('identifies editions explicitly even when the source returns reversed rows',async()=>{globalThis.fetch=jest.fn().mockResolvedValue({ok:true,json:async()=>({data:rows})});await expect(loadProphetAyah('7:23')).resolves.toEqual({arabic:'Arabic fixture',meaning:'English fixture'});});
  it('rejects an incorrect reference instead of attaching text to the wrong ayah',async()=>{globalThis.fetch=jest.fn().mockResolvedValue({ok:true,json:async()=>({data:rows})});await expect(loadProphetAyah('7:24')).rejects.toThrow('unexpected ayah');});
  it('reports network failures for retry instead of supplying invented content',async()=>{globalThis.fetch=jest.fn().mockResolvedValue({ok:false});await expect(loadProphetAyah('7:23')).rejects.toThrow('Please try again');});
});


describe('complete Hisn al-Muslim content segments',()=>{
 it('renders content for every catalogue entry, including instructions and narrations',()=>{for(const entry of duaLibrary.entries){expect(entrySegments(entry).length).toBeGreaterThan(0);}});
 it('retains source instructions verbatim',()=>{const entry=duaLibrary.entries.find(e=>e.id==='entry-000024')!;expect(entrySegments(entry)[0].dua).toEqual({arabic:entry.steps![0].arabic,translation:entry.steps![0].text});});
 it('keeps all existing recitation bookmark indices stable',()=>{for(const entry of duaLibrary.entries){const original=recitations(entry);const segments=entrySegments(entry);original.forEach((item,index)=>{expect(segments.find(s=>s.kind==='recitation'&&s.dua===item.dua)?.index).toBe(index);});}});
 it('includes nested repeat steps and preserves source repetition counts',()=>{const entry={id:'fixture',title:'Fixture',chapterId:'fixture',variations:[{steps:[{type:'repeat',times:3,steps:[{items:[{dua:{arabic:'Source fixture'}}]}]}]}]};expect(entrySegments(entry)[0]).toMatchObject({kind:'recitation',count:3,dua:{arabic:'Source fixture'}});});
});
