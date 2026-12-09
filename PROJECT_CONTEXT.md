# Athlete HQ project context
## Purpose and architecture
Personal athletic training PWA, purple theme with blue planned-workout cards and teal accent. GitHub Pages at https://korrbane.github.io/athlete-hq/index.html. Vanilla HTML/CSS/JS; index.html main render/state, workout-catalog.js dated plans and guided logging, workout-flow.js preparation/review/finish, cloud-sync.js Supabase sync, profile.js personalization, progress-insights.js analytics, workout-history.js history, cardio-session.js and timed-stages.js timers, exercise-library.js reference exercise database, sw.js offline cache, manifest.json PWA. Real and sample records separated; local storage athlete-hq-v1; cloud sync uses athlete_entries and athlete_profiles with RLS. Never store private records or credentials here.
## Established requirements
Guided prep checklist, exercise-by-exercise navigation, planned vs actual results, previous performance, exercise-specific logging, optional notes, add/remove extra sets with confirmation for recorded results, completion/skip actions, review and save. Real exercise photos and specific technique instructions with direct reference links; no cartoons; one return button. Extra training at session review. Cardio timer goals: distinct walk/jog/run/sprint/recovery segments, continuous transitions, stopwatch, sound cues, pause/resume/reset, background elapsed time, wake lock. Progress/history should reflect actual results with correct units. Recovery check-ins editable; profile/avatar/theme/accent, cloud sync, backups, app update controls. Keep demo fictional and reset only selected demo session. Real mode has no temporary test reset.
## Design
Mobile-first compact layout, purple theme, blue plan cards, clear hierarchy, consistent button spacing. Enhanced motion approved in both modes: page/exercise transitions, local overview and add-set animation, success feedback, reduced-motion support. Do not replay unrelated animations for local actions. Navigation opens at top; local actions preserve scroll. Weekly planner paired emojis fit in icon container. Session badges date-aware. No redundant status selector or training rationale clutter.
## Training approach
Athletic development, sprint preparation, strength and coordination; use actual logged performance and recovery, repeat comparable sessions periodically, vary intelligently, prioritize evidence and qualified coaching. Age-appropriate supervised technique and gradual progression; no mandatory failure or maximal testing. Private schedule, injury details, personal records and individual preferences beyond generic product requirements belong in private context, not this public repository.
## Current release and open work
Beta 1.92. Guided logging hides weight for recognized bodyweight exercises and duration/pass-based work, retains weight for weighted lifts. Completion checks and previous performance updated. Historical summaries, progress analytics and extra-training library still need unit-consistency review. Demo sync conflict UX/local-only demo sync proposed, not implemented. Full motion settings not implemented. Live browser regression testing pending; do not claim verified. Data protection policy is mandatory. This is a reconstructed handoff, not an exhaustive transcript; inspect source for exact behavior. Update this file as requirements evolve.
Current release update: Beta 1.93 adds Backup & Recovery settings and independent recovery navigation. No storage changes; historical backups pending.

## Consolidated knowledge baseline (2026-12-07)
Source Beta 1.93; live deployment unverified. The knowledge system is indexed in KNOWLEDGE_INDEX.md. Extra Training is session-level only: extra reps/load/sets for a planned movement belong in its ordinary actual results, not a duplicate extra workout. Whole additional activities belong once at Session Review. Settings > Backup & Recovery integration is user-approved; preserve independent export and existing sync. Spreadsheet compatibility is a legacy supporting workflow, not a requirement to replace the PWA. See CONTEXT_AUDIT.md for provenance and limitations.

## Knowledge schema 2
Expanded operational manuals indexed in knowledge-manifest.json. Beta 1.93 runtime unchanged; source questions in OPEN_WORK.md.

## Universal initialization
AGENT_INITIALIZATION.md provides the permanent cross-conversation entry point and reusable short prompt. No runtime changes.

## Original conversation reference
ORIGINAL_CHAT_REFERENCE.md captures historical requirements from the supplied original conversation. Consult it alongside current design, decisions and source; no runtime change from this recovery.

## Beta 1.94 — Workout Preview
User requested a polished read-only daily plan preview on Workout home. Added information-style secondary button and dedicated preview screen using selected-date catalog plans/timed stages; return to home without starting prep or changing actuals. Available in both modes when plan exists. No storage/schema/sync changes. Source committed; browser and deployment verification pending.

- Beta 1.95: user replaced full-width Workout Preview button with small circular information icon in upper-right of workout card, with accessible label and 44px touch target. Same read-only preview, both modes; no record or schema changes. Source committed; mobile/browser verification pending.

- Beta 1.96: remove redundant workout type text beside home-card preview icon in both modes, retaining session status and title. UI-only; source committed, browser verification pending.

- Beta 1.97: add phone battery / portable charger readiness check to prep checklist, appended to preserve existing checkbox indices. Existing valid main log inputs save locally on input; cloud sync queued after 1700ms; Finish marks completion; Extra Training requires explicit entry submission. Abrupt power-loss recovery not tested. No changes to record storage or cloud sync. Source committed; browser verification pending.

- Beta 1.98: approved preparation order Clothes & Shoes, Inhaler & Breathing Plan, Water / Shaker, Phone Battery, Headphones, Keys & Phone. Consistent title case and concise descriptions. Prep session state uses stable item IDs with legacy index mapping and backward-compatible array; no athlete record or cloud changes. Source committed; browser and migration execution tests pending.

- Beta 1.99: adaptive first preparation item: Lifting Shoes & Clothes, Running Shoes & Clothes, BOTH Shoes & Clothes, or Workout Clothes for explicitly home sessions. Prefer explicit catalog footwear metadata (lifting/running/both/home), otherwise infer from recognized planned movements/stages; unknown plans retain generic footwear reminder. Stable checklist ID retained. No actual records or sync changes. Source committed; browser tests pending. Keep individual footwear ownership/model details private.

- Beta 2.00: approved footwear checklist visual distinction: lifting 🏋️👟 purple, running 🏃👟 blue, both 👟👟 gold, home 👕 green. Fixed-width nonwrapping emoji tile; retain titles, checkbox IDs, generic fallback and both modes. No record changes. Source committed and inspected; device rendering tests pending.
