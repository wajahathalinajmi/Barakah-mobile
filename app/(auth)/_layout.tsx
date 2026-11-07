import React from 'react';
import { Stack } from 'expo-router';

// Authentication is guarded by the root stack. Keep this nested navigator mounted
// rather than issuing a competing redirect while its parent changes auth groups.
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'none' }} />;
}
