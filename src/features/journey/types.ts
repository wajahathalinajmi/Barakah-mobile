import type { TrackerState } from '../../types/tracker';
import type { PrayerTimes } from '../../services/prayerTimes';

export const activities = ['prayer','morning-adhkar','evening-adhkar','quran','dhikr','reflection'] as const;
export type Activity = typeof activities[number];
export type Practice = Exclude<Activity,'prayer'>;
export type LocalWindow = Readonly<{id:string;start:string;end:string}>;
// Input contracts only: no settings UI, defaults persisted to accounts, or feature flag.
export type JourneyPreferences = Readonly<{
  enabled:boolean;
  categories:Readonly<Partial<Record<Activity,boolean>>>;
  routines?:Readonly<{morning?:boolean;evening?:boolean;counterIds?:readonly string[]}>;
  windows?:Readonly<Partial<Record<Practice,readonly LocalWindow[]>>>;
  linkedHabitIds?:Readonly<Partial<Record<Practice,string>>>;
  prayerLeadMinutes?:number;
}>;
export type LocationIdentity = Readonly<{city:string;country:string;method:number}>;
// Metadata describes the existing service request. The engine never fetches it.
export type PrayerEnvelope = Readonly<{schedule:Readonly<PrayerTimes>;location:LocationIdentity;fetchedAt:number;expiresAt:number}>;
export type QuranChapter = Readonly<{number:number;englishName:string;numberOfAyahs:number}>;
export type Completion = Readonly<{activity:Practice;date:string;timeZone:string;targetKey?:string;periodKey?:string}>;
export type Dismissal = Readonly<{recommendationId:string;expiresAt:number}>;
export type LastDhikr = Readonly<{counterId:string;date:string;timeZone:string;at:number}>;
export type JourneyInput = Readonly<{
  now:number;timeZone:string;selectedDate:string;ownerReady:boolean;
  state:Readonly<TrackerState>;preferences:JourneyPreferences;
  // Existing records have no stored timezone. Caller must attest their day convention.
  recordsTimeZone?:string;
  prayerSchedules?:readonly PrayerEnvelope[];
  quranChapters?:readonly QuranChapter[];
  content?:Readonly<{morningAdhkar:boolean;eveningAdhkar:boolean;reflection:boolean}>;
  completions?:readonly Completion[];dismissals?:readonly Dismissal[];lastDhikr?:LastDhikr;
}>;
export type Period = Readonly<{key:string;start:number;end:number;startDate:string}>;
export type TimeContext = Readonly<{now:number;timeZone:string;date:string;dayStart:number;dayEnd:number}>;
export type RoutineEvidence = 'completed'|'incomplete'|'unknown';
export type JourneyContext = Readonly<{
  time:TimeContext;preferences:JourneyPreferences;
  prayers:readonly Readonly<{name:string;at:number;date:string;timeZone:string;expiresAt:number}>[];
  quran?:Readonly<{surahId:number;surahName:string;ayah:number}>;
  counters:readonly Readonly<{id:string;name:string;count:number}>[];
  routines:Readonly<Record<'morning-adhkar'|'evening-adhkar',Readonly<{available:boolean;completion:RoutineEvidence;sourceIds:readonly string[]}>>>;
  reflectionAvailable:boolean;linkedCompleted:readonly Practice[];
  completions:readonly Completion[];dismissals:readonly Dismissal[];reflectionRecorded:boolean;
}>;
export type Destination =
  | Readonly<{kind:'prayer';prayer:string;date:string;timeZone:string;at:number}>
  | Readonly<{kind:'quran';surahId:number;ayah:number}>
  | Readonly<{kind:'adhkar';mode:'morning'|'evening'}>
  | Readonly<{kind:'dhikr-counter';counterId:string;date:string}>
  | Readonly<{kind:'notes';promptDate:string}>;
export type Recommendation = Readonly<{
  id:string;ruleVersion:1;activity:Activity;slot:'prayer'|'quran'|'dhikr'|'reflection';
  priority:number;explanation:string;destination:Destination;
  validFrom:number;expiresAt:number;periodKey:string;targetKey:string;sourceIds:readonly string[];
}>;
export type JourneyResult = Readonly<{recommendations:readonly Recommendation[];primary:Recommendation|null}>;
