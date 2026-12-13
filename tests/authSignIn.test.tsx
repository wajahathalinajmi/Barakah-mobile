import React from 'react';
import { Alert } from 'react-native';
import { mount, act } from './mounted';
import SignInScreen from '../app/(auth)/sign-in';
const mockSignIn=jest.fn(async()=>{}),mockReplace=jest.fn(()=>{throw Error('Imperative navigation must not race the protected navigator');});
jest.mock('expo-router',()=>({Link:'Link',router:{replace:()=>mockReplace()}}));
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({signIn:mockSignIn,signUp:jest.fn(),state:{appearance:'light'}})}));
jest.mock('../src/services/supabase',()=>({supabaseConfigured:true}));
jest.mock('../src/features/sanctuary/ArchivalScreen',()=>({ArchivalScreen:'ArchivalScreen'}));
jest.mock('../src/components/ui',()=>({Button:'Button',Label:'Label',Title:'Title'}));
it('successful sign-in delegates routing to the session guard without an error alert',async()=>{
 const alert=jest.spyOn(Alert,'alert').mockImplementation(()=>{});const root=await mount(<SignInScreen/>);
 const field=(label:string)=>root.container.queryAll(n=>n.props.accessibilityLabel===label && !!n.props.onChangeText,{matchDeepestOnly:true})[0];
 const email=field('Email address'),password=field('Password');
 expect(email.props.style).toEqual(expect.arrayContaining([expect.objectContaining({
  backgroundColor:'transparent',borderBottomColor:'rgba(154, 118, 53, 0.22)',minHeight:48,
 })]));
 await act(async()=>{email.props.onChangeText('synthetic@example.invalid');password.props.onChangeText('synthetic fixture only');});
 await act(async()=>{await root.container.queryAll(n=>n.type==='Button')[0].props.onPress();});
 expect(mockSignIn).toHaveBeenCalledWith('synthetic@example.invalid','synthetic fixture only');
 expect(mockReplace).not.toHaveBeenCalled();expect(alert).not.toHaveBeenCalled();
 await act(async()=>root.unmount());alert.mockRestore();
});
