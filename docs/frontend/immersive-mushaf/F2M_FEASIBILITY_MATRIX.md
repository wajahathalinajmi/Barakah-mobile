# Feasibility decision matrix

| Candidate | Finger curl | Arabic/Tajweed | RTL | Device FPS/memory | Complexity/dependency |
|---|---|---|---|---|---|
| Native live-view perspective transform | Partial: flat card only | Existing native rendering retained | Requires validation | NOT MEASURED | Low, no dependency; fails curvature objective |
| Existing native capture + Android Canvas cylindrical strips | Implemented experimental deformation, NOT visually accepted | Captures original renderer, fidelity UNVERIFIED | Rightward-next policy tested; visual mapping UNVERIFIED | NOT MEASURED | Medium/high, no added dependency |
| Native capture + GPU mesh/shader engine | Potential true corner curl, not implemented | Texture fidelity UNVERIFIED | UNVERIFIED | NOT MEASURED | High; new graphics/dependency integration needs benchmark and approval |

Selected M1 experiment: second candidate. Native Canvas allows a reversible no-dependency proof, with temporary textures, blank underside, curved projection and finger updates. This is a cylindrical-strip prototype, not a validated physical corner fold or a slide dressed as an accepted curl. GPU/native mesh remains an alternative if strip seams/quality/frame times fail. Do not choose GPU dependency without review.

Two decoded captures at most, each limited to8million pixels/4096px dimensions; worst-case pixel storage64MB, NOT a measured allocation or acceptable production budget. Native diagnostic exposes actual allocated bitmap bytes only when run. No entire-Quran cache. Require equal aspect geometry in harness; viewport/source changes must discard captures. A source page that overflows must remain readable in the conventional reader, not be flattened/clipped for animation.

### Device status update
Canvas candidate now DEVICE-TESTED on SamsungFlip6 via staging1009: actual right/left completion and cancellation observed after preparation. Curvature quality still FAILS premium book target; native curve remains cylindrical, not a corner fold. One sampled scenario Androidp95=9ms(739frames), two captures16.49MB; processPSS243–308MB. Not sustained-FPS, latency, memory-stability or full Arabic/Tajweed fidelity certification. Pixel comparison differed1.48% in selected resting region. No GPU candidate benchmark yet.
