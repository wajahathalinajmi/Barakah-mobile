import { dateInZone, prayerInstant } from '../home/homePresentation';
import { coreWindowDefinitions, type AnchorName, type CoreWindowId } from './windowDefinitions';
export type WindowScheduleInput = Readonly<{ timings: Readonly<Record<string, string>>; timezone: string; requestedDate: string }>;
export type WindowInstance = Readonly<{
  windowId: CoreWindowId; definitionVersion: 1; localDate: string; timeZone: string;
  startInstant: number; endInstant: number; status: 'upcoming' | 'active' | 'ended';
  timingBasis: 'provider' | 'maghrib-proxy'; draft: boolean;
}>;
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const clock = (value: unknown): value is string => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
/** Same-day input evaluation only. No ambient clock, fetching, fallback clock windows or persistence. */
export function evaluateWindows(input: WindowScheduleInput, nowInstant: number): readonly WindowInstance[] {
  if (!object(input) || !object(input.timings) || typeof input.timezone !== 'string' || !input.timezone || /^[+-]/.test(input.timezone) || typeof input.requestedDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input.requestedDate) || !Number.isFinite(nowInstant)) return [];
  const { timings, timezone, requestedDate } = input;
  try {
    if (dateInZone(nowInstant, timezone) !== requestedDate) return [];
    const at = (anchor: AnchorName): number | null => clock(timings[anchor]) ? prayerInstant(requestedDate, timings[anchor], timezone) : null;
    const stamps: Partial<Record<AnchorName, number | null>> = {};
    for (const name of ['Fajr','Sunrise','Dhuhr','Asr','Sunset','Maghrib','Isha'] as const) stamps[name] = at(name);
    // Malformed/absent Sunset may use the named proxy. A well-formed unresolved instant is not guessed.
    const proxy = !clock(timings.Sunset);
    const endpoint: AnchorName = proxy ? 'Maghrib' : 'Sunset';
    const output: WindowInstance[] = [];
    for (const definition of coreWindowDefinitions) {
      const chain: readonly AnchorName[] = definition.windowId === 'morning' ? ['Fajr','Sunrise','Dhuhr'] : ['Dhuhr','Asr',endpoint,'Isha'];
      const values = chain.map(name => stamps[name]);
      if (values.some((value,index) => typeof value !== 'number' || (index > 0 && value <= values[index-1]!))) continue;
      const endAnchor = definition.windowId === 'evening' ? endpoint : definition.anchors.end;
      const start = stamps[definition.anchors.start], end = stamps[endAnchor];
      if (typeof start !== 'number' || typeof end !== 'number' || start >= end || dateInZone(start,timezone) !== requestedDate || dateInZone(end,timezone) !== requestedDate) continue;
      output.push(Object.freeze({windowId:definition.windowId,definitionVersion:definition.definitionVersion,localDate:requestedDate,timeZone:timezone,startInstant:start,endInstant:end,
        status:nowInstant < start ? 'upcoming' : nowInstant < end ? 'active' : 'ended',
        timingBasis:definition.windowId === 'evening' && proxy ? 'maghrib-proxy' : 'provider',draft:definition.review === 'draft'}));
    }
    return Object.freeze(output);
  } catch { return []; }
}
