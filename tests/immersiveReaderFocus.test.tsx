import React from 'react';
import {View} from 'react-native';
import {mount,act} from './mounted';
import {useImmersiveReader} from '../src/features/quran/immersive/useImmersiveReader';
const mockRemove=jest.fn(),mockAdd=jest.fn(()=>({remove:mockRemove})),mockImmersive=jest.fn(async(_enabled:boolean)=>{});
jest.mock('react-native',()=>({View:'View',Platform:{OS:'android'},BackHandler:{addEventListener:(...args:unknown[])=>mockAdd(...args as [])}}));
jest.mock('expo',()=>({requireNativeModule:()=>({setReaderImmersive:mockImmersive})}));
jest.mock('expo-router',()=>({useFocusEffect:(callback:()=>void)=>require('react').useEffect(callback,[callback])}));
function Probe(){useImmersiveReader();return <View/>;}
test('reader blocks Back only while focused and restores bars/listener on exit',async()=>{mockAdd.mockClear();mockRemove.mockClear();mockImmersive.mockClear();const root=await mount(<Probe/>);expect(mockAdd).toHaveBeenCalledWith('hardwareBackPress',expect.any(Function));const handler=(mockAdd.mock.calls[0] as unknown as [string,()=>boolean])[1];expect(handler()).toBe(true);expect(mockImmersive).toHaveBeenCalledWith(true);await act(async()=>root.unmount());expect(mockRemove).toHaveBeenCalledTimes(1);expect(mockImmersive).toHaveBeenLastCalledWith(false);});
