import React from 'react';import {mount,act} from './mounted';import SignInScreen from '../app/(auth)/sign-in';
import { StyleSheet } from 'react-native';
jest.mock('expo-router',()=>({Link:'Link'}));jest.mock('../src/state/AppProvider',()=>({useApp:()=>({signIn:jest.fn(),signUp:jest.fn(),state:{appearance:'light'}})}));jest.mock('../src/services/supabase',()=>({supabaseConfigured:true}));jest.mock('../src/components/ui',()=>({Button:'Button',Label:'Label',Title:'Title'}));
jest.mock('../src/features/sanctuary/ArchivalScreen', () => ({ ArchivalScreen: 'ArchivalScreen' }));

it('shows the adult-only notice as plain secondary text only on sign-up', async () => {
  const root = await mount(<SignInScreen />);
  try {
    const notices = () => root.container.queryAll(node =>
      node.props.children === 'This app is for adults (18+)', { matchDeepestOnly: true });
    expect(notices()).toHaveLength(0);
    const [toggle] = root.container.queryAll(node => node.type === 'Button' && node.props.title === 'Create an account');
    await act(async () => toggle.props.onPress());
    expect(notices()).toHaveLength(1);
    const style = StyleSheet.flatten(notices()[0].props.style);
    expect(style.color).toBe('#565E58');
    expect(style.borderWidth).toBeUndefined();
    expect(style.elevation).toBeUndefined();
    expect(root.container.queryAll(node => !!node.props.onChangeText, { matchDeepestOnly: true })
      .map(node => node.props.accessibilityLabel)).toEqual(['Your name', 'Email address', 'Password']);
  } finally {
    await act(async () => root.unmount());
  }
});

const {readFileSync}=require('node:fs') as {readFileSync:(p:string,e:string)=>string};
it('all current audience drafts say 18+, not the superseded 16+ audience, and policy explains deferred offline cleanup',()=>{for(const path of ['docs/launch/PRIVACY_POLICY_DRAFT.md','docs/launch/site/privacy-policy-draft.html','docs/launch/DATA_SAFETY_DRAFT.md','docs/launch/site/delete-account.html']){const text=readFileSync(path,'utf8');expect(text).toMatch(/18(?:\+| and above)/);expect(text).not.toMatch(/16\+|aged 16|16–17/);}const policy=readFileSync('docs/launch/PRIVACY_POLICY_DRAFT.md','utf8');expect(policy).toContain('next successful account-gone check');expect(policy).toContain('Offline devices keep their local data');expect(policy).not.toContain('one-minute intervals');});

