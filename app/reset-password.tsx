import React, { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Button, Label, Title } from '@/components/ui';
import { ArchivalScreen } from '@/features/sanctuary/ArchivalScreen';
import { SanctuaryField, SanctuarySection } from '@/features/sanctuary/FormLayout';
import { useSanctuaryTheme } from '@/features/sanctuary/material';
import { useApp } from '@/state/AppProvider';

export default function CompletePasswordReset() {
  const router = useRouter();
  const theme = useSanctuaryTheme();
  const { updatePassword, session } = useApp();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  async function save() {
    if(busy)return;
    if (password.length < 8) return Alert.alert('Choose a longer password', 'Use at least 8 characters.');
    setBusy(true);
    try { await updatePassword(password); Alert.alert('Password updated', 'You can continue with your Barakah account.'); router.replace('/(tabs)'); }
    catch (error) { Alert.alert('Could not update password', error instanceof Error ? error.message : 'The reset link may have expired. Request a new one.'); }
    finally { setBusy(false); }
  }
  if(!session)return <ArchivalScreen><Title eyebrow="Account recovery" title="Open your reset link." subtitle="Request a fresh password-reset email, then open its link on this device."/><Link href="/(auth)/forgot-password" asChild><Pressable accessibilityRole="link" style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}><Text style={{ color: theme.action }}>Request a reset link</Text></Pressable></Link></ArchivalScreen>;
  return <ArchivalScreen><Title eyebrow="Secure your account" title="Choose a new password." /><SanctuarySection><Label>New password</Label><SanctuaryField accessibilityLabel="New password" editable={!busy} autoComplete="new-password" returnKeyType="done" onSubmitEditing={save} value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 8 characters" /><Button title={busy ? 'Saving…' : 'Update password'} disabled={busy} onPress={save} /></SanctuarySection></ArchivalScreen>;
}

