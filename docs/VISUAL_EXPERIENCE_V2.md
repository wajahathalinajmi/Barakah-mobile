# Barakah — Visual Experience & Art Direction (V2 exploration)

Status: Design exploration brief, 2026-12-08. This adds a design responsibility and proposes a direction for review. It does not replace the approved B00-H reference, authorize a UI implementation, alter app functionality, or define production religious content.

## New role: Lead Visual Experience Designer (Art Direction, Illustration & Motion)

Own the emotional, graphical and interactive expression of Barakah end to end. Work alongside Product/UX Design and Engineering, rather than treating artwork as decoration after wireframing.

Responsibilities:
- Define a distinctive brand world, illustration grammar, icon family, composition, light/dark color behavior and art direction for every major surface.
- Design original, cohesive asset sets with editable source layers, reusable scene components, and documented rights/provenance; avoid generic mosque stock art and imitation of other apps.
- Own the motion language: state-driven illustration, micro-interactions, transitions, tactile/haptic feedback, onboarding and thoughtful completion states.
- Prototype interactions with realistic timings and states (Rive or native motion where appropriate; choose runtime after performance validation). Deliver static/reduced-motion alternatives.
- Collaborate with Product/UX on hierarchy and flow; with engineers on native performance, accessibility and actual interaction states; with Islamic content reviewers on religious sensitivity and fidelity.
- Review working builds on Android, including Z Flip 6, larger/smaller screens, dark theme, larger text and accessibility. Reject attractive still mockups that fail to feel coherent in use.

Deliverables: visual-world moodboard, illustration and icon system, motion specification (purpose, triggers, timings, easing, fallback), original layered source assets and export manifest, interactive Home prototype in all prayer states, review checklist and device evidence. Product owner signs off on the visual direction before implementation.

## Why revisit the current design?

The approved Home reference is elegant and readable yet heavily card-based: artwork is mostly concentrated in the prayer card, repeated icon tiles and ornamental motifs. It communicates utility more strongly than atmosphere. This is an observation of the approved reference, not a live audit of current animations or build.

## Proposed direction: The Living Sanctuary

A recognizable, restrained visual world that makes Barakah feel like a quiet place to return to, rather than a checklist dressed in Islamic styling.
- Home: a cohesive illustrated horizon whose ambient palette and light follow local prayer periods. A single focal next-prayer action; readable prayer times and intentions remain accessible. Study a less card-heavy layout without removing useful features.
- Prayer: accurate real times and countdown; gentle transition into next prayer state. Never imply that a visual effect is a religious requirement.
- Qur'an: reading comes first; subtle page transitions, a stable Arabic/Tajweed text surface, clean focus mode and saved position. No animation interfering with legibility or verse accuracy.
- Dhikr: a quiet tactile counter with subtle optional haptics and responsive progress; no punitive streaks or worship-as-competition.
- Intentions: a growing geometric motif or non-figurative garden as an optional record of completed personal intentions; encourage returning after missed days without guilt. Never represent divine reward, righteousness or acceptance mathematically.
- Learn: original editorial illustrations, approachable lesson entry, clear progress and respectful presentation.
- Rewards/profile: thoughtful personal reflections and milestones rather than dopamine-maximizing mechanics. Preserve meaningful core functions and five-tab navigation for initial exploration.
- System: warm ivory and forest green may remain brand anchors, but not a monochrome constraint; test rich dawn, dusk, night and daylight accents. Use restrained depth, intentional typography, layered original non-figurative illustration and selective motion. Respect user preferences, reduced motion, readable contrast and battery.

## Benchmarks and what to learn (not copy)

- Apple Design Awards 2026: cohesive graphics, custom animation and interaction; Tide Guide adapts its palette to the time of day: https://developer.apple.com/design/awards/
- Headspace brand motion system: purposeful pacing, layered scenes and consistent illustrative language: https://live.standards.site/headspace/motion
- (Not Boring): transforms routine utilities into responsive, tactile experiences without abandoning utility: https://support.notbor.ing/press
- Duolingo/Rive: event-driven artwork and reusable interactive states, not mascot imitation or pressure-based engagement: https://rive.app/use-cases

## Exploration and acceptance

1. Produce original visual directions and compare their emotional resonance, distinctiveness, religious appropriateness, navigation clarity and feasibility.
2. Develop a motion storyboard for Home from launch through prayer state, intention completion and Quran resume; validate the dark and reduced-motion variants.
3. Obtain product-owner sign-off on concept, illustrations, and interactive prototype before replacing the existing visual manifest or implementing a redesign.
4. Implement one vertical slice, test actual device performance and accessibility, then expand surface by surface. Retain accurate data, Arabic/Tajweed fidelity, existing navigation/auth/storage contracts, and source attribution. No production changes are authorized by this brief alone.

Quality gate: recognizable without the logo; useful with motion disabled; legible and responsive; coherent across all states; authentic and respectful; original and production-feasible.
