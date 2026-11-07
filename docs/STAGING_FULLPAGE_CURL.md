# Full-page straight curl refinement

Staging reader now uses no vertical scrolling or scroll gesture competition. Horizontal activation6dp; deliberate horizontal travel12dp commits, or6dp+velocity200dp/s. Vertical motion/tap jitter rejected. Tests cover short gestures and accidental/invalid input. Release spring mass0.7/stiffness250/damping28. If page textures are unavailable, accepted gestures use immediate conventional navigation; no half-page drag required. Current source loading must still complete; no guarantee of paging to unavailable network content.

Reader angle override0 (vertical fold axis), centered touchY, radius0.301; replaces the earlier user-approved diagonal appearance only in this staging reader. Existing cylinder mapping bends the surface through its fold band; no rigid card rotation. Needs visual confirmation on real text after build.

Native opt-in fitHeight measures the fully shaped original text at candidate sizes, selecting the largest fitting size with minimum18sp and1.7x line spacing. At most9 measure iterations, no text edits/line insertion. Cutout and navigation safe margins retained. If text cannot fit at the minimum (including larger system font scales), explicit standard-reader escape is shown; no promise that all604pages fit every viewport/font scale. Source page breaks preserved; printed QCF line layout still unavailable. Other screens retain original sizing because fitHeight defaults0.

Validation: TypeScript PASS;48suites/401tests PASS13.495s before final safe-margin adjustment; final TypeScript and cloud regressions required. Native fit algorithm requires cloud compilation and on-device dense-page/large-text checks. Existing long-press controls and reader-only Back behavior retained. No production installation/data/schema changes.

## Cloud retry after runner loss
Run42350023823 passed tests/setup but Android runner lost communication after53minutes; no compiler failure was recovered, and log archive returned BlobNotFound. Resource exhaustion remains a hypothesis, not established fact.

Reliability changes: pnpm content-store caching; Gradle setup/cache; no persistent Gradle daemon; Kotlin in Gradle process instead of separate compiler daemon; existing one-worker/native compiler pool retained; plain build log and30second CPU/RAM/disk samples uploaded on normal failure/success cleanup. Abrupt runner death can still prevent artifact upload. No tests/lint disabled, no app changes or paid runner provisioned. Initial cache misses still require full compilation. Native text-fit Kotlin reviewed without identifying a confirmed syntax defect; actual cloud compilation remains the gate.
