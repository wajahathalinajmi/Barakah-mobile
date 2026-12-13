import { windowTimingReview, type CoreWindowId } from './windowDefinitions';
import type { JourneyAccess } from '../../config/featureFlags';
import { isReview, isVariantReview } from './manifest';
import type { Review, VariantReview } from './types';
/** Same expo-constants android.package identities as stagingCurlEnabled; no platform import or privileged control. */
export function practiceEnvironment(identity: unknown): 'staging' | 'production' | 'unknown' {
  if (identity === 'com.barakah.spiritualtracker.cloudqa' || identity === 'com.barakah.spiritualtracker.staging') return 'staging';
  return identity === 'com.barakah.spiritualtracker' ? 'production' : 'unknown';
}
export type PracticeEligibilityInput = Readonly<{
  environmentIdentity: unknown; journey: JourneyAccess;
  manifestReview: Review; collectionReview: Review; itemReviews: readonly Review[];
  timingReview: Review; variantReview: VariantReview;
}>;
export type PracticeEligibility = Readonly<{ mayRender: boolean; requiresDraftLabel: boolean }>;
const denied: PracticeEligibility = Object.freeze({ mayRender: false, requiresDraftLabel: false });
/** Publication gate only; never changes review metadata, authorizes server access or evaluates a time window. */
export function resolvePracticeEligibility(input: PracticeEligibilityInput): PracticeEligibility {
  if (!input || input.journey?.eligible !== true || input.journey.spiritualJourneyEnabled !== true) return denied;
  const env = practiceEnvironment(input.environmentIdentity);
  if (env === 'unknown' || !Array.isArray(input.itemReviews) || !input.itemReviews.length || !isVariantReview(input.variantReview)) return denied;
  const reviews: unknown[] = [input.manifestReview, input.collectionReview, input.timingReview, ...input.itemReviews];
  if (!reviews.every(isReview)) return denied;
  const draft = reviews.some(r => r.review === 'draft') || input.variantReview === 'unresolved';
  if (env === 'production' && draft) return denied;
  return { mayRender: true, requiresDraftLabel: draft };
}

export type CoreWindowEligibilityInput = Omit<PracticeEligibilityInput, 'timingReview'> & Readonly<{ windowId: CoreWindowId }>;
/** Bind the publication gate to the actual static definition; caller metadata cannot replace timing review. */
export function resolveCoreWindowEligibility(input: CoreWindowEligibilityInput): PracticeEligibility {
  if (!input) return denied;
  const timingReview = windowTimingReview(input.windowId);
  return timingReview ? resolvePracticeEligibility({ ...input, timingReview }) : denied;
}
