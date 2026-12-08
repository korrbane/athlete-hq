# Architecture and verification handbook
## Source map
index.html: state, render, CSS, date navigation, local storage, validation, settings, exports. workout-catalog.js: dated definitions, guided exercise plans, logging, overview, rest timers, review, guides. workout-flow.js: prep, session lifecycle, completion, demo reset. cloud-sync.js: authentication, merge and conflicts. workout-history.js: history. progress-insights.js: analytics. cardio-session.js: cardio session implementation. timed-stages.js: timed stages and cues. profile.js: appearance and profile. exercise-library.js: shared reference database. sw.js and manifest.json: PWA and cache. Inspect current source for exact APIs.
## State contracts
Local storage athlete-hq-v1; state.real and state.sample are distinct; state.demo selects active mode. Existing records contain sets keyed by exercise, legacy w/r values, notes and sprints. Session navigation has separate mode/date sessionStorage keys. Preserve dates and exercise identifiers. Supabase athlete_entries has user_id, mode, day, payload, modified_at; athlete_profiles stores account profile. RLS enabled at last inspection; verify before changes. No private records, secrets or backups in public repo. Cloud merge may present field-level conflicts; sample conflicts are not real conflicts. Proposed local-only demo sync is not implemented. Do not silently discard conflicting real values. Any deletion semantics need durable cross-device handling and tests.
## Release process
1. Read AGENTS, context, data policy, design, architecture, changelog and current source.
2. Identify requested scope and dependencies; distinguish design experiment from general correction.
3. Inspect storage and sync impact. Stop data-affecting changes if verified backup or isolated migration test unavailable.
4. Implement minimal coherent changes; preserve existing functionality and unrelated user decisions.
5. Run syntax checks, isolated fixtures, and browser regression checks where available. Never use live records for destructive testing.
6. Increment visible/internal Beta version, changed script query references, service worker cache; preserve update controls and storage keys. Documentation-only commits need no app bump.
7. Verify deployment and report actual evidence and gaps. Give version-specific link.
8. Update context, changelog, design requirements and open issues. Keep previous decisions and superseded behavior traceable.
## Regression checklist
- Mobile narrow viewport and desktop; light/dark, custom accent; safe areas and fixed nav.
- Both modes: correct dates, plan navigation, prep, first Previous, overview, next, skip, review, finish, edit, saved history.
- Local actions do not jump scroll, restart unrelated animation, lose input or interrupt timers.
- Weighted, bodyweight, unilateral, time and pass logs; empty/zero/decimal validation; extra set removal confirmation; correct units and counts; previous performance and history.
- Existing historical fixtures load unchanged; refresh/offline/reconnect; account sign-in/out; cross-device edits and conflicts; demo reset cannot touch real.
- Timers pause/resume/reset, elapsed time while backgrounded, continuous transitions, cues, volume, wake lock; no unintended stage advancement.
- Guide photos and exact exercise links, missing image fallback, one return action.
- PWA install, cache update, Check for Updates and Reload Latest Files.
- Verify no credentials/private records in commits.
## Known verification gaps as of 1.92
No live browser regression verification by prior agent. Guided unit-aware logging implemented, but historical summaries, analytics, exports and extra training need consistency audit. Name-based logging classifier incomplete for future exercises. Guide coverage/photo links not exhaustively checked. Demo cloud conflicts can occur on extra set deletion. Full motion settings not implemented. Continuous cardio desired behavior not fully integrated into all dated sessions. Do not claim these are fixed without testing.

## Source inspection baseline and cross-surface tests
Beta 1.93 source contains logUnit/needsWeight/logged in workout-catalog.js, guided lifecycle in workout-flow.js, mergeFields/retrieve/upload/resolve in cloud-sync.js, separate profile sync, and standalone recovery.html. Function presence is not behavioral verification. Before changing any shared logging helper, enumerate callers in index, catalog, flow, history, insights and export. Test old records and blank/zero values with fictional fixtures. For extra work test planned extra sets versus separate session-level activities and check totals after reload. Compare runtime file blob SHAs before and after documentation-only transactions. See RELEASE_VERIFICATION.md for the evidence matrix.

## Expanded source and QA
SYSTEM_REFERENCE.md records observed anchors; QA_MATRIX.md defines 22 synthetic scenarios, not completed tests. Investigate cloud retrieval limit and offline library precache gap.
