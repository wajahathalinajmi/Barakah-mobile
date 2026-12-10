import React, { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { QuranReading } from './quran';

// The tab exposes the current recitation controls until the Listening Sanctuary gate.
export default function ListenRoute() {
  const [active, setActive] = useState(false);
  useFocusEffect(useCallback(() => {
    setActive(true);
    return () => setActive(false);
  }, []));
  return active ? <QuranReading listen /> : null;
}
