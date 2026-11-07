export type PrayerTimes = { timings: Record<string, string>; methodName: string; date?: string; timezone?: string };

export async function fetchPrayerTimes(date: string, city: string, country: string, method: number, signal?: AbortSignal): Promise<PrayerTimes> {
  const [year, month, day] = date.split('-');
  const apiDate = `${day}-${month}-${year}`;
  const query = new URLSearchParams({ city, country, method: String(method) });
  const response = await fetch(`https://api.aladhan.com/v1/timingsByCity/${apiDate}?${query}`, { signal });
  if (!response.ok) throw new Error('Prayer times are unavailable right now.');
  const payload = await response.json();
  if (payload.code !== 200 || !payload.data?.timings || typeof payload.data.timings !== 'object' || Array.isArray(payload.data.timings) || !['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].every(name => typeof payload.data.timings[name] === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d(?:\s.*)?$/.test(payload.data.timings[name]))) throw new Error('Prayer-time response was incomplete.');
  return { date, timezone: typeof payload.data.meta?.timezone === 'string' ? payload.data.meta.timezone : undefined, timings: payload.data.timings, methodName: payload.data.meta?.method?.name ?? 'Selected calculation' };
}
