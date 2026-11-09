# Core timing behavior review

This document describes draft app behavior for review. It states no religious ruling and grants no approval. No reviewer identity, decision or citation is supplied.

| Window | Definition version | Collection | Start anchor (inclusive) | End anchor (exclusive) | Review status | Reviewer decision | Requested changes | Citation | Reviewer name | Review date |
|---|---|---|---|---|---|---|---|---|---|---|
| morning | 1 | morning | Fajr | Sunrise | draft | | | | | |
| evening | 1 | evening | Asr | Sunset | draft | | | | | |

## Other behavior requiring review

| Behavior | App behavior | Reviewer decision | Requested changes | Citation | Reviewer name | Review date |
|---|---|---|---|---|---|---|
| Maghrib proxy | Missing or malformed Sunset uses Maghrib if it resolves and the evening ordering is valid. The instance is flagged maghrib-proxy. | | | | | |
| Unresolved local instant | A well-formed anchor that the existing conversion helper cannot resolve (including a DST gap/fold) omits its dependent window. It is not replaced by an invented instant. | | | | | |
| No fallback | No valid dependent schedule means no window. No clock-based replacement, yesterday/tomorrow anchor, midnight-crossing or before-sleep evaluation is included. | | | | | |
| Extended tiers | Both definitions have endpoint=unset and enabled=false. No extended evaluation or enable option exists. | | | | | |
| Day and ordering | Only the requested current provider-local date is evaluated. Morning validates Fajr < Sunrise < Dhuhr; evening validates Dhuhr < Asr < selected Sunset/Maghrib < Isha. Bad anchors omit the dependent window. | | | | | |
| Output state | Upcoming before start, active from start inclusive until end exclusive, ended from end. Returning ended is not a recorded practice result. | | | | | |

## Questions for the reviewer

| Question | Reviewer decision | Requested changes | Citation | Reviewer name | Review date |
|---|---|---|---|---|---|
| Are these two core windows acceptable defaults? | | | | | |
| Is Maghrib acceptable as a proxy for Sunset, and in which cases? | | | | | |
| How should high-latitude or missing-value cases behave? The draft implementation returns no dependent window when required input is unusable. | | | | | |
| Should Sunrise, Asr and Sunset values from the app methods be accepted as-is: Muslim World League (MWL), Karachi, ISNA, Umm Al-Qura and Egyptian? | | | | | |
| The app exposes no Asr calculation school setting. Asr time differs between calculation schools, so the evening window's start differs. Is the app's current Asr acceptable as the evening window start, and should a school setting be required before the evening window is offered? | | | | | |

Review decisions in this document do not update source definitions automatically. Core definitions remain draft. Extended endpoints remain unset and disabled. No time-of-day samples or source wording have been created here.
