import React from 'react';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { SanctuaryPreview } from '@/features/sanctuary/SanctuaryPreview';

export default function SanctuaryEvidenceRoute() {
  const params = useLocalSearchParams<{ paper?: string; start?: string }>();
  const router = useRouter();
  if (!__DEV__ && process.env.EXPO_PUBLIC_SANCTUARY_EVIDENCE !== '1') return <Redirect href="/" />;
  const paper = params.paper === 'light' ? 'light' : 'dark';
  return <SanctuaryPreview key={paper + ':' + params.start} initialPaper={paper} start={params.start}
    showControls={__DEV__} onExit={router.canGoBack() ? () => router.back() : undefined} />;
}
