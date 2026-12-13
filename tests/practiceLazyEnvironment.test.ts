let mockConstantsLoads=0;
jest.mock('expo-constants',()=>{mockConstantsLoads++;return {__esModule:true,default:{expoConfig:{android:{package:'com.barakah.spiritualtracker'}}}};});
test('practice environment module defers its expo-constants edge until identity is actually requested',()=>{
 jest.isolateModules(()=>{const adapter=require('../src/features/practice/environment');expect(mockConstantsLoads).toBe(0);expect(adapter.practiceIdentity()).toBe('com.barakah.spiritualtracker');expect(mockConstantsLoads).toBe(1);});
});
