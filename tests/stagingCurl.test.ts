import {approvedCurl} from '../src/features/quran/immersive/approvedCurl';
import {stagingCurlEnabled} from '../src/features/quran/immersive/stagingCurl';
import Constants from 'expo-constants';
jest.mock('expo-constants',()=>({__esModule:true,default:{expoConfig:{android:{package:'com.barakah.spiritualtracker'}}}}));
test('curl stays out of production and is enabled in both QA identities',()=>{expect(stagingCurlEnabled()).toBe(false);for(const id of ['com.barakah.spiritualtracker.staging','com.barakah.spiritualtracker.cloudqa']){Constants.expoConfig!.android!.package=id;expect(stagingCurlEnabled()).toBe(true);}Constants.expoConfig!.android!.package='unrelated';expect(stagingCurlEnabled()).toBe(false);});
test('staging uses the user-finalized visual preset',()=>{expect(approvedCurl).toEqual({radius:.301,angle:2.005,touchY:.5});});
