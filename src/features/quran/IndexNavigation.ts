import { createContext } from 'react';

// The Quran route owns the index/reader transition inside the shared tab navigator.
export const IndexNavigation = createContext<(readerOpen: boolean) => void>(() => {});
