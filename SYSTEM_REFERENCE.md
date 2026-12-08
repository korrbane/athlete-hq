# Application source reference
Baseline Beta 1.93, b2667c42a76c7e37c648ff281453df1d2f96164e. Targeted source inspection, not browser verification.
| System | Source | Acceptance |
|---|---|---|
| Dashboard/calendar | index.html | correct date labels, no mutation on viewing |
| Preparation/finish | workout-flow.js currentKey, persist, finish | mode/date isolation, editable saved actuals |
| Guided logging | workout-catalog.js logUnit, needsWeight, logged, goStep, removeSet | appropriate fields, explicit skip, extra-only removal |
| Overview/navigation | workout-catalog.js loadSteps, goStep | local motion, navigation top |
| Guides | exercise-library.js and index.html | exact real photos, fallback, single return |
| Rest/cardio | workout-catalog.js, cardio-session.js current/input/check/view/progress | independent timers, segment results |
| Timed stages | timed-stages.js hydrateTimer, store, sync | deadline, pause/resume, background state |
| Sprint/extra training | index.html, workout-flow.js | correct units, distinct extra activities once |
| History | workout-history.js extract, entries, detail, goToWorkout | actuals and correct mode/date |
| Analytics | progress-insights.js strength, coreResults, distances, sprints, cardio, recovery | comparable metrics, no fake PR |
| Recovery | index.html | editable check-in and persistence |
| Profile/settings | profile.js localLoad, localSave, apply, push, loadRemote | account/theme isolation |
| Auth/sync | cloud-sync.js retrieve, upload, mergeFields, sync | preserve conflicts and offline edits |
| Backup | index.html, recovery.html | independent read-only export; selective restore pending |
| PWA | sw.js, manifest.json | coherent version and offline fallback |
## Data flow
index owns shared date/mode/render and local athlete-hq-v1 state. Catalog and flow write actuals; history and insights consume them. Cloud sync merges local and remote; profile has separate sync. Recovery page independently reads cloud. Service worker caches assets, not athlete records.
## Observations
logUnit searches dated plans then hold-name fallback; needsWeight excludes names and time/pass units; logged checks field presence, not full semantics. removeSet protects prescribed rows and confirms populated extras. Session keys athlete-steps: plus mode/date; checklist uses sessionStorage. Timed stages store index, remaining, running, deadline, pausedForBackground. Cloud retrieve selects mode/day/payload/modified_at with limit 3000; completeness beyond limit unknown. Main recovery checks local persistence.
## PWA
CACHE athlete-hq-v99, verified shell athlete-hq-verified-shell. Navigation fetches fresh shell, compares Beta version, falls back to verified/installed shell or 503. Recovery bypasses navigation handler. Install Promise.allSettled does not guarantee complete cache. Exercise library absent from initial ASSETS; first-use offline coverage unverified. Activation retains v98. Manifest standalone with index start and 192/512 icons. External Supabase SDK dependency. Preserve storage across updates. Trace exact callers before changes; escape text, validate inputs, handle errors, preserve focus and avoid unnecessary rerenders.
