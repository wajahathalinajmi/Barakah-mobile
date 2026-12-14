import {loadReading,loadRecitation,loadJuzStart,loadAyahRecitation,loadTransliteration} from '../src/services/quranResources';
const originalFetch=globalThis.fetch;
const chapter=(id=2)=>({number:id,name:'Synthetic test metadata',englishName:'Test',englishNameTranslation:'Test',numberOfAyahs:1,revelationType:'Test',ayahs:[{number:8,numberInSurah:1,text:'synthetic test content only',page:2,juz:1,audio:'https://example.invalid/fixture.mp3'}]});
const reply=(data:unknown)=>Promise.resolve({ok:true,json:async()=>({code:200,data})} as Response);
afterEach(()=>{globalThis.fetch=originalFetch;});
it('loads Arabic and meaning without requesting or depending on audio',async()=>{const fetcher=jest.fn((url:any)=>reply(chapter()));globalThis.fetch=fetcher as any;const result=await loadReading(2,false,new AbortController().signal);expect(result.verses[0].translation).toBe('synthetic test content only');expect(fetcher).toHaveBeenCalledTimes(2);expect(fetcher.mock.calls.some(([url])=>String(url).includes('alafasy'))).toBe(false);});
it('retains Arabic if meaning is unavailable and does not fabricate a translation',async()=>{globalThis.fetch=jest.fn((url:any)=>String(url).includes('en.sahih')?Promise.reject(Error('offline')):reply(chapter())) as any;const result=await loadReading(2,true,new AbortController().signal);expect(result.verses[0].text).toBe('synthetic test content only');expect(result.verses[0].translation).toBeUndefined();expect(result.warning).toContain('unavailable');});
it('rejects wrong Arabic chapter rather than displaying mismatched content',async()=>{globalThis.fetch=jest.fn(()=>reply(chapter(3))) as any;await expect(loadReading(2,false,new AbortController().signal)).rejects.toThrow('different');});
it('does not attach wrong-chapter meanings',async()=>{globalThis.fetch=jest.fn((url:any)=>reply(chapter(String(url).includes('en.sahih')?3:2))) as any;const result=await loadReading(2,false,new AbortController().signal);expect(result.verses[0].translation).toBeUndefined();});
it('cancelled requests cannot return a new reading document',async()=>{globalThis.fetch=jest.fn(()=>reply(chapter())) as any;const abort=new AbortController();abort.abort();await expect(loadReading(2,false,abort.signal)).rejects.toThrow('cancelled');});
it('only exposes supplied secure audio URLs aligned to the requested chapter',async()=>{globalThis.fetch=jest.fn(()=>reply(chapter())) as any;expect(await loadRecitation(2,new AbortController().signal)).toEqual({1:'https://example.invalid/fixture.mp3'});globalThis.fetch=jest.fn(()=>reply(chapter(3))) as any;await expect(loadRecitation(2,new AbortController().signal)).rejects.toThrow('different');});

it('uses returned Juz boundaries rather than invented page arithmetic',async()=>{const first={...chapter().ayahs[0],juz:2,page:22,numberInSurah:142,surah:chapter()};globalThis.fetch=jest.fn(()=>reply({number:2,edition:{identifier:'quran-uthmani'},ayahs:[first]})) as any;const result=await loadJuzStart(2,new AbortController().signal);expect(result).toMatchObject({juz:2,page:22,numberInSurah:142});await expect(loadJuzStart(31,new AbortController().signal)).rejects.toThrow('1 to 30');globalThis.fetch=jest.fn(()=>reply({number:2,edition:{identifier:'quran-uthmani'},ayahs:[{...first,juz:3}]})) as any;await expect(loadJuzStart(2,new AbortController().signal)).rejects.toThrow('valid Juz');});

it('binds native recitation to the selected ayah and reciter', async () => {
  const signal = new AbortController().signal;
  const audio = { ...chapter().ayahs[0], surah: { number: 2 }, edition: { identifier: 'ar.husary' } };
  globalThis.fetch = jest.fn(() => reply(audio)) as typeof fetch;
  await expect(loadAyahRecitation(2, 1, 'ar.husary', signal)).resolves.toBe(audio.audio);
  await expect(loadAyahRecitation(2, 2, 'ar.husary', signal)).rejects.toThrow('selected ayah');
  await expect(loadAyahRecitation(2, 1, 'ar.alafasy', signal)).rejects.toThrow('reciter');
});

it('loads transliteration only from the selected surah and transliteration edition', async () => {
  const signal = new AbortController().signal;
  globalThis.fetch = jest.fn(() => reply({ ...chapter(), edition: { identifier: 'en.transliteration' } })) as typeof fetch;
  await expect(loadTransliteration(2, signal)).resolves.toEqual({ 1: 'synthetic test content only' });
  await expect(loadTransliteration(3, signal)).rejects.toThrow('different');
  globalThis.fetch = jest.fn(() => reply({ ...chapter(), edition: { identifier: 'en.sahih' } })) as typeof fetch;
  await expect(loadTransliteration(2, signal)).rejects.toThrow('unexpected edition');
});
