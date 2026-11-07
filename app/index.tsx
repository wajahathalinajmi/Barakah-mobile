import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { LoadingState, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';

export default function IndexRoute() {
  const { session, loading } = useApp();
  if (loading) return <Screen><LoadingState /></Screen>;
  return <Redirect href={session ? '/(tabs)' : '/(auth)/sign-in'} />;
}
