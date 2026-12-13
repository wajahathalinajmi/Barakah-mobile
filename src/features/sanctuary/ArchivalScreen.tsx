import type { ComponentProps } from 'react';
import { Screen } from '@/components/ui';
import { ArchivalSurface } from './ArchivalSurface';

export function ArchivalScreen(props: Omit<ComponentProps<typeof Screen>, 'archival'>) {
  return <ArchivalSurface><Screen {...props} archival /></ArchivalSurface>;
}
