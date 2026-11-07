import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { localDate } from '@/utils/dates';

// Roll over an open Home at local midnight, including when returning from background.
// Browsing an older day must remain on that day.
export function useHomeDay() {
  const [today, setToday] = useState(localDate);
  const [selectedDate, setSelectedDate] = useState(today);
  const previousToday = useRef(today);
  useEffect(() => {
    const refresh = () => setToday(localDate());
    const interval = setInterval(refresh, 15_000);
    const listener = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
    return () => { clearInterval(interval); listener.remove(); };
  }, []);
  useEffect(() => {
    const previous = previousToday.current;
    if (previous !== today) {
      previousToday.current = today;
      setSelectedDate(date => date === previous ? today : date);
    }
  }, [today]);
  return { today, selectedDate, setSelectedDate };
}
