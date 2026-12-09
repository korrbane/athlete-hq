# Athlete HQ changelog
Reconstructed from prior development context; not exhaustive. All listed releases were source commits; live browser verification was not completed by the agent.
- 1.92: planner emoji fit, date-aware session labels, automatic completion/modified status and skip action; remove status dropdown.
- 1.91: exercise-specific guided logging, bodyweight reps, duration and passes; plan/history/count changes. Analytics and extra training consistency pending.
- 1.90: approved demo motion and controls promoted to real mode.
- 1.89: navigation scroll fix.
- 1.88: remove set alignment, compact status and bottom navigation.
- 1.87: independent overview, add/remove set controls.
- 1.85–1.86: demo motion preview and enhanced transitions.
- 1.84: removed temporary real-mode test reset.
- 1.83: checklist back navigation; temporary reset subsequently removed.
- 1.82: dated guided workouts enabled in real mode.
- 1.80–1.81: real exercise photos and shared exercise library.
- 1.70–1.79: guided workout flow, extra training, set logging, null guards and guide navigation improvements.
- Documentation: DATA_PROTECTION.md added; AGENTS.md and PROJECT_CONTEXT.md establish durable handoff. No app version bump for documentation-only changes.

- Documentation expansion: added feature acceptance criteria, decision register, open work/risk register, detailed programming framework and handoff protocol; AGENTS.md requires all. No runtime changes.

- 1.93: Backup & Recovery settings, independent recovery link, service worker bypass for recovery navigation. Historical backups pending; browser verification pending.

- 2026-12-07 knowledge consolidation (documentation only): integrate context audit into main, add knowledge index, logging/data contract, programming workflow and release verification guide; clarify Extra Training boundaries, backup status, private context and source precedence. Preserve Beta 1.93 runtime and database; no app release or browser verification claimed.

- Knowledge schema 2: eight operational manuals and structured manifest, expanded policy and cross-references. Documentation only; no runtime or database changes.

- Added Universal Agent Initialization Protocol, linked from AGENTS.md, index and manifest. Documentation only; no runtime or database changes.

- Original conversation recovery: added ORIGINAL_CHAT_REFERENCE.md and integrated it into mandatory onboarding and manifest; recovered detailed UI, timer, sync, demo, progress, programming and rejected-feature requirements. Documentation only.

## Beta 1.94 — Workout Preview
User requested a polished read-only daily plan preview on Workout home. Added information-style secondary button and dedicated preview screen using selected-date catalog plans/timed stages; return to home without starting prep or changing actuals. Available in both modes when plan exists. No storage/schema/sync changes. Source committed; browser and deployment verification pending.

- Beta 1.95: user replaced full-width Workout Preview button with small circular information icon in upper-right of workout card, with accessible label and 44px touch target. Same read-only preview, both modes; no record or schema changes. Source committed; mobile/browser verification pending.

- Beta 1.96: remove redundant workout type text beside home-card preview icon in both modes, retaining session status and title. UI-only; source committed, browser verification pending.

- Beta 1.97: add phone battery / portable charger readiness check to prep checklist, appended to preserve existing checkbox indices. Existing valid main log inputs save locally on input; cloud sync queued after 1700ms; Finish marks completion; Extra Training requires explicit entry submission. Abrupt power-loss recovery not tested. No changes to record storage or cloud sync. Source committed; browser verification pending.

- Beta 1.98: approved preparation order Clothes & Shoes, Inhaler & Breathing Plan, Water / Shaker, Phone Battery, Headphones, Keys & Phone. Consistent title case and concise descriptions. Prep session state uses stable item IDs with legacy index mapping and backward-compatible array; no athlete record or cloud changes. Source committed; browser and migration execution tests pending.

- Beta 1.99: adaptive first preparation item: Lifting Shoes & Clothes, Running Shoes & Clothes, BOTH Shoes & Clothes, or Workout Clothes for explicitly home sessions. Prefer explicit catalog footwear metadata (lifting/running/both/home), otherwise infer from recognized planned movements/stages; unknown plans retain generic footwear reminder. Stable checklist ID retained. No actual records or sync changes. Source committed; browser tests pending. Keep individual footwear ownership/model details private.

- Beta 2.00: approved footwear checklist visual distinction: lifting 🏋️👟 purple, running 🏃👟 blue, both 👟👟 gold, home 👕 green. Fixed-width nonwrapping emoji tile; retain titles, checkbox IDs, generic fallback and both modes. No record changes. Source committed and inspected; device rendering tests pending.
