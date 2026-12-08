# Open work and risk register (baseline Beta 1.92)
Priority 0: data integrity. No verified end-to-end browser/cloud regression suite documented. Before data-affecting work, obtain recoverable backup and isolated test fixtures. Review array deletion/merge semantics, offline and cross-device edits. Never test destructively on real data.
Priority 1: unit consistency. Guided logging supports recognized bodyweight, unilateral, duration and passes; audit history, session summaries, progress analytics, CSV/JSON export and extra training. Existing legacy w/r schema and name heuristics can misclassify exercises. Do not silently reinterpret historical values. Explicit metadata is proposed, not implemented.
Priority 1: completion semantics. Review whether completion status persists across devices/reload and whether partial or skipped exercises are correctly represented. Preserve existing notes and results.
Priority 2: visual verification. Test narrow mobile screens, planner emoji fit, remove button alignment, bottom navigation, overview/add-set local animation, scroll and focus. User approved earlier motion but no comprehensive browser verification. Reduced motion must work.
Priority 2: guides. Audit exact photo mapping and external asset availability, especially drills and variations; ensure fallback and return navigation.
Priority 2: timers. Continuous cardio and stopwatch requirements are established; integration across dated workouts incomplete. Verify background elapsed time, cues, pause/reset, wake lock and navigation.
Priority 3: proposed demo sync simplification and conflict UI showing actual values rather than internal paths. Requires separate approval and safe testing.
Priority 3: motion preference settings (Off/Subtle/Standard/Enhanced) proposed; not implemented.
## Issue template
ID, observed behavior, expected behavior, affected version/mode/device, reproduction, evidence, suspected cause (label uncertainty), data risk, proposed fix, tests, status. Close only with evidence; preserve historical issue record.

## Beta 1.93 and knowledge consolidation
Backup & Recovery settings and independent emergency export exist in source; authenticated browser export, historical snapshots, selective restoration and isolated restore tests remain open. Extra Training placement is clarified by user instruction; audit duplicate counting and review layout. Documentation inconsistencies in README and backup status are corrected in this consolidation. Full transcript recovery, live deployment verification and comprehensive regression testing remain open. These gaps do not block public-safe documentation-only work.

## Source-derived questions
Investigate cloud retrieve limit 3000, exercise-library absence from initial service-worker ASSETS and semantic validation beyond presence checks. These are observations, not confirmed defects. QA_MATRIX.md cases unrun.
