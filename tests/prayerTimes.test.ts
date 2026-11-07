import {fetchPrayerTimes} from '../src/services/prayerTimes';
const times={Fajr:'05:22',Sunrise:'06:36',Dhuhr:'12:23',Asr:'15:43',Maghrib:'18:10',Isha:'19:19'};
afterEach(()=>jest.restoreAllMocks());
it('retains the requested day, provider timezone and actual timetable',async()=>{
 globalThis.fetch=jest.fn(async()=>({ok:true,json:async()=>({code:200,data:{timings:times,meta:{timezone:'Asia/Kolkata',method:{name:'Fixture method'}}}})})) as unknown as typeof fetch;
 const result=await fetchPrayerTimes('2026-10-24','Mumbai','India',3);expect(result).toEqual({date:'2026-10-24',timezone:'Asia/Kolkata',timings:times,methodName:'Fixture method'});
 expect(globalThis.fetch).toHaveBeenCalledWith(expect.stringContaining('/24-10-2026?city=Mumbai&country=India&method=3'),expect.anything());
});
it('rejects incomplete or malformed timings instead of showing invented values',async()=>{
 for(const timings of [true,{}, {...times,Maghrib:1810},{...times,Fajr:'99:99'}]){
 globalThis.fetch=jest.fn(async()=>({ok:true,json:async()=>({code:200,data:{timings}})})) as unknown as typeof fetch;
 await expect(fetchPrayerTimes('2026-10-24','Mumbai','India',3)).rejects.toThrow('incomplete');
 }
});
