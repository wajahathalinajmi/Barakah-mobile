import React, { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import { Button, Label, Title } from '@/components/ui';
import { ArchivalScreen } from '@/features/sanctuary/ArchivalScreen';
import { SanctuaryField, SanctuarySection } from '@/features/sanctuary/FormLayout';
import { typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { useApp } from '@/state/AppProvider';
import { supabaseConfigured } from '@/services/supabase';

export default function SignInScreen() {
  const theme = useSanctuaryTheme();
  const { signIn, signUp } = useApp();
  const emailRef=useRef<React.ComponentRef<typeof TextInput>>(null); const passwordRef=useRef<React.ComponentRef<typeof TextInput>>(null);
  const [showPassword,setShowPassword]=useState(false);
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if(busy)return;
    if (!email.trim() || !password) return Alert.alert('Complete the form', 'Enter your email and password.');
    if (mode === 'sign-up' && !name.trim()) return Alert.alert('Add your name', 'We use it to greet you in Barakah.');
    if(mode==='sign-up'&&password.length<8)return Alert.alert('Choose a longer password','Use at least 8 characters.');
    setBusy(true);
    try {
      if (mode === 'sign-in') await signIn(email, password);
      else {
        const hasSession = await signUp(name, email, password);
        if (!hasSession) return Alert.alert('Check your email', 'Confirm your account, then sign in to continue.');
      }
      // The protected root navigator selects the authenticated route on session change.
    } catch (error) { Alert.alert(mode === 'sign-in' ? 'Could not sign in' : 'Could not create your account', error instanceof Error ? error.message : 'Please try again.'); }
    finally { setBusy(false); }
  }

  return <ArchivalScreen>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={{ alignItems: 'center', marginTop: 36, marginBottom: 24 }}>
        <View style={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
          <Text style={{ color: theme.action, fontSize: 34 }}>✳</Text>
        </View>
        <Title eyebrow="Your private space" title={mode === 'sign-in' ? 'Welcome back.' : 'Begin with intention.'} subtitle="A quiet place to tend to what matters." />
      </View>
      <SanctuarySection>
        {mode === 'sign-up' && <>
          <Text style={[typography.ui, { color: theme.secondary, fontSize: 14, lineHeight: 22, marginBottom: 12 }]}>
            This app is for adults (18+)
          </Text>
          <Label>Your name</Label><SanctuaryField accessibilityLabel="Your name" editable={!busy} onSubmitEditing={()=>emailRef.current?.focus()} value={name} onChangeText={setName} autoCapitalize="words" placeholder="How should we greet you?" maxLength={60} returnKeyType="next" />
        </>}
        <Label>Email address</Label><SanctuaryField ref={emailRef} accessibilityLabel="Email address" editable={!busy} onSubmitEditing={()=>passwordRef.current?.focus()} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" returnKeyType="next" />
        <Label>Password</Label><SanctuaryField ref={passwordRef} accessibilityLabel="Password" editable={!busy} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoComplete={mode === 'sign-in' ? 'password' : 'new-password'} placeholder="At least 8 characters" returnKeyType="done" onSubmitEditing={submit} />
        <Pressable accessibilityRole="button" accessibilityLabel={showPassword?'Hide password':'Show password'} onPress={()=>setShowPassword(v=>!v)} style={{minWidth:48,minHeight:48,justifyContent:'center',alignSelf:'flex-end'}}><Text style={{fontFamily:'AppBody',color:theme.action}}>{showPassword?'Hide password':'Show password'}</Text></Pressable>
        <Button title={busy ? 'Please wait…' : mode === 'sign-in' ? 'Sign in' : 'Create account'} disabled={busy} onPress={submit} />
        {!supabaseConfigured && <Text style={{ color: theme.error, marginTop: 12 }}>Account services are unavailable in this build. Please try again later.</Text>}
        {mode === 'sign-in' && <Link href="/(auth)/forgot-password" asChild><Pressable accessibilityRole="link" style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.action }}>Forgot your password?</Text>
        </Pressable></Link>}
      </SanctuarySection>
      <Text style={{ textAlign: 'center', color: theme.secondary }}>
        {mode === 'sign-in' ? 'New to Barakah?' : 'Already have an account?'}
      </Text>
      <Button title={mode === 'sign-in' ? 'Create an account' : 'Sign in'} disabled={busy}
        onPress={() => setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')} />
      <Text style={{ color: theme.secondary, textAlign: 'center', fontSize: 12, lineHeight: 18, marginTop: 22 }}>Your practice is personal. Sign in to keep your habits and reading place in sync.</Text>
    </KeyboardAvoidingView>
  </ArchivalScreen>;
}


