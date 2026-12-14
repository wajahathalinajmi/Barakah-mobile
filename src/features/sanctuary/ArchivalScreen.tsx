import type { ComponentProps } from 'react';
import { Screen } from '@/components/ui';
import { SanctuarySurface } from './SanctuarySurface';

export function ArchivalScreen(props: Omit<ComponentProps<typeof Screen>, 'archival'>) {
  return <SanctuarySurface><Screen {...props} archival /></SanctuarySurface>;
}
