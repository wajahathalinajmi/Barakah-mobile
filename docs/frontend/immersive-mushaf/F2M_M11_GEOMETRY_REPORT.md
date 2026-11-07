# F2-M1.1 geometry report — 2 November 2026

## Scope and baseline
Active mobile root: C:/Users/wasif/Downloads/Barakah-mobile. Its AGENTS.md is absent; supplied Barakah instructions and current frontend/M1 documents were followed. Existing production module config remains unchanged/unregistered; only existing staging prototype registration/route is used. Original Quran text renderer, Quran screen, Home and B01/B02 code are not edited. Previous1010 native source is retained in baseline-1010/BarakahCurlPrototypeModule.kt.txt, and CylinderBaseline.kt is selectable at runtime for comparison.

The old engine projected64 horizontal-X-controlled strips with constant vertical geometry. Finger Y was used to cancel gestures, not shape the fold; this produced the observed vertical mechanical crease.

## New model
Native Canvas mesh,24columns ×32rows,825vertices/1536triangles. CornerFold.kt is an Android-independent kernel. It selects upper/lower origin from touch Y; uses both drag coordinates to derive a fold-normal through the corner/finger midpoint; offsets the neutral line by half the curved arc to reduce corner lag; uses a variable-radius curved band and a reflected blank underside. Positive elevation is projected through a finite perspective camera. The kernel writes into preallocated float buffers. Radius changes with2D drag distance. Front/back normals classify projected triangles.

Canvas.drawBitmapMesh maps the trusted capture onto the projected mesh. Front clipping and opaque paper back-face paths keep reverse-side Quran glyphs hidden. Back faces receive tonal paper lighting, not mirrored/generated Arabic. Multi-stroke contact shading follows the diagonal back-face path and lift; no fixed vertical shadow band. A small shader is recreated per frame: this is bounded temporary allocation but still a profiling/optimization target. Canvas path clipping and back-face edge coverage require actual pixel inspection before fidelity acceptance.

This is an incremental Canvas experiment, not a new graphics dependency/GL renderer. No package added. If device quality/performance fail, any major GPU architecture/dependency change still requires review.

## Gesture and page progression
Native coordinates are device pixels. Next advances via a rightward drag from the left-side safe region; previous mirrors geometry in world coordinates while preserving bitmap texture orientation. Upper/lower selection and actual drag Y change the fold. Native receives continuous motion updates; decoding/capture occurs before gestures only. Distance/velocity choose settle vs cancel. Animator cancellation suppresses turn events; one native turn is serialized. Two-dimensional geometry is real source implementation, not visual acceptance.

Safe inset is max(32dp, reported system-gesture inset+8dp), with a usable internal grab region. No global Back setting or gesture exclusion rectangle changes. System Back remains outside the region; physical coexistence is NOT TESTED on the new build.

## Transition state machine
LIVE → CAPTURING → READY → native DRAGGING → SETTLING → LIVE(cancel) or HANDOFF(complete) → LIVE.
- Until native confirms both decoded surfaces, touch cannot turn.
- Capture cancellation/identity change releases completed and late files exactly once.
- Native errors dispose the capture job and leave live text.
- Native overlay draws nothing at rest; original semantic TextView stays visible.
- Accepted native turn holds the adjacent texture rather than flashing the old page.
- Harness promotes the prepared adjacent data atomically; surface keys retain the already-laid-out native next page when it becomes current. New capture remains blocked until new adjacent data matches exact page/script/theme/viewport identity.
- Background, resize, script/geometry/direction changes cancel readiness/animation. No saved progress is written.

Live page remains scrollable if too tall; placeholder-sized native layout does not authorize capture. This remains source-page grouping with flowing text, not an exact printed facsimile. Capture bounds and file restrictions remain app-owned cache only, max8million pixels/image and4096px dimensions. Two surfaces only; measurement metadata is pruned to the two surfaces.

## Static fidelity review and references
Mask triangles now match the drawBitmapMesh cell diagonal used by Android (a/b/d and a/d/c, normalized for path winding). Front classification additionally rejects reversed projected winding; all mask subpaths have consistent winding to avoid cancellation holes. Back paint opacity resets to255 after shadow drawing. These source safeguards do not replace moving-frame pixel inspection.

Primary references consulted: [Android Canvas](https://developer.android.com/reference/android/graphics/Canvas), [hardware acceleration](https://developer.android.com/develop/ui/views/graphics/hardware-accel), [system gesture insets](https://developer.android.com/develop/ui/views/layout/edge-to-edge), and [AOSP SkiaCanvas mesh implementation](https://android.googlesource.com/platform/frameworks/base/+/HEAD/libs/hwui/SkiaCanvas.cpp). Android notes bitmap-mesh antialias limitations; boundaries/seams remain an explicit device quality gate. No rendering algorithm is copied from a third-party package.
