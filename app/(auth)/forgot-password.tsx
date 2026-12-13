import React, { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { Link } from 'expo-router';
import { Button, Label, Title } from '@/components/ui';
import { ArchivalScreen } from '@/features/sanctuary/ArchivalScreen';
import { SanctuaryField, SanctuarySection } from '@/features/sanctuary/FormLayout';
import { useSanctuaryTheme } from '@/features/sanctuary/material';
import { useApp } from '@/state/AppProvider';

export default function ForgotPasswordScreen() {
  const theme = useSanctuaryTheme();
  const { requestPasswordReset } = useApp();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit() {
    if(busy)return;
    if (!email.trim()) return Alert.alert('Enter your email', 'We’ll send a reset link if an account matches.');
    setBusy(true);
    try { await requestPasswordReset(email); Alert.alert('Check your inbox', 'If your account exists, a reset link is on its way.'); }
    catch (error) { Alert.alert('Could not send the link', error instanceof Error ? error.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <ArchivalScreen><Title eyebrow="Account help" title="Reset your password." subtitle="We’ll email you a secure link to choose a new password." /><SanctuarySection><Label>Email address</Label><SanctuaryField accessibilityLabel="Email address" editable={!busy} autoComplete="email" returnKeyType="send" onSubmitEditing={submit} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" /><Button title={busy ? 'Sending…' : 'Send reset link'} disabled={busy} onPress={submit} /></SanctuarySection><Link href="/(auth)/sign-in" asChild><Pressable accessibilityRole="link" style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}><Text style={{ color: theme.action }}>Back to sign in</Text></Pressable></Link></ArchivalScreen>;
}
