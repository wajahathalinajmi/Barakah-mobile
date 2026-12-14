import { createContext } from 'react';

// The Quran route owns the index/reader transition inside the shared tab navigator.
export type ReaderCanvas = 'verse' | 'mushaf' | null;

export const IndexNavigation = createContext<(canvas: ReaderCanvas) => void>(() => {});
