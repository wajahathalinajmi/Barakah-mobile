let mockPackage:unknown='com.barakah.spiritualtracker.staging';
jest.mock('expo-constants',()=>({__esModule:true,default:{get expoConfig(){return {android:{package:mockPackage}};}}}));
import {practiceIdentity} from '../src/features/practice/environment';
import {practiceEnvironment} from '../src/features/practice/eligibility';
test.each(['com.barakah.spiritualtracker.staging','com.barakah.spiritualtracker.cloudqa','com.barakah.spiritualtracker','unknown',undefined])('reads expo identity without upgrading review: %s',identity=>{mockPackage=identity;expect(practiceIdentity()).toBe(identity);expect(practiceEnvironment(practiceIdentity())).toBe(identity==='com.barakah.spiritualtracker'?'production':identity==='unknown'||identity===undefined?'unknown':'staging');});
