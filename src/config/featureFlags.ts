// One canonical resolver for native and the generated website bundle.
export type JourneyPolicy = 'off' | 'development' | 'test-accounts' | 'eligible-users';
export type JourneyRelease = Readonly<{ policy: JourneyPolicy; developmentOverride: boolean }>;
export const journeyRelease: JourneyRelease = Object.freeze({ policy: 'off', developmentOverride: false });
export type FlagSession = { expires_at?: number; user: { id: string; app_metadata?: Record<string, unknown> } };
export type FlagInput = { session: FlagSession | null; ownerId: string | null; ready: boolean; now: number; optedIn: boolean; supported: boolean; developmentRuntime?: boolean };
export type JourneyAccess = Readonly<{ eligible: boolean; spiritualJourneyEnabled: boolean }>;
const denied: JourneyAccess = Object.freeze({ eligible: false, spiritualJourneyEnabled: false });
// Flags control UX only. Server authorization/RLS must never depend on them.
export function resolveJourneyFlag(input: FlagInput, release: JourneyRelease = journeyRelease): JourneyAccess {
  if (!input || typeof input !== 'object' || !release || typeof release !== 'object') return denied;
  const { session, ownerId, now } = input;
  if (input.ready !== true || input.supported !== true || typeof ownerId !== 'string' || !ownerId || !session?.user || typeof session.user.id !== 'string' || session.user.id !== ownerId || !Number.isFinite(now) || !Number.isFinite(session.expires_at) || session.expires_at! * 1000 <= now) return denied;
  let eligible = false;
  if (release.policy === 'development') eligible = input.developmentRuntime === true && release.developmentOverride === true;
  if (release.policy === 'eligible-users') eligible = true;
  if (release.policy === 'test-accounts') {
    const grant = session.user.app_metadata?.barakahJourney;
    if (grant && typeof grant === 'object' && !Array.isArray(grant)) {
      const g = grant as Record<string, unknown>;
      // Admin-attested, bounded grant, not evidence of a fresh network validation.
      eligible = g.ownerId === ownerId && g.enabled === true && typeof g.verifiedAt === 'number' && typeof g.expiresAt === 'number' && Number.isFinite(g.verifiedAt) && Number.isFinite(g.expiresAt) && g.verifiedAt <= now && now < g.expiresAt && g.expiresAt - g.verifiedAt <= 86400000;
    }
  }
  return { eligible, spiritualJourneyEnabled: eligible && input.optedIn === true };
}
