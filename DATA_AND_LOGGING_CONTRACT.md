# Data and logging contract
## Existing boundaries
Local key athlete-hq-v1; real and sample state separated. Cloud athlete_entries uses user_id, mode, day, payload, modified_at; athlete_profiles stores account preferences. Schema observed by read-only query in audit. RLS and ownership must be verified before changes. Legacy sets use w/r; do not change storage or reinterpret historical data without migration safeguards.
## Semantic contract
| Exercise type | Actual input | Avoid |
|---|---|---|
| Weighted | load and reps, clarify per implement | inferred load |
| Bodyweight | reps | forced zero weight |
| Unilateral | reps per side when prescribed | inferred side counts |
| Hold | seconds | treating seconds as reps |
| Aerobic | duration, relevant optional metrics | load volume |
| Drill | passes or prescribed distance | universal rep field |
| Sprint | prescribed distance/time units | mixing incompatible distances |
Blank is unknown; zero is explicit only where meaningful. Planned values never substitute for actuals. Preserve names, dates, notes and units. Extra sets on planned exercises belong to normal actuals; separate extra activities appear once in review.
## Cross-surface checklist
Plan card, actual inputs, validation, set count, completion, previous performance, review, history, progress, CSV/JSON export, cloud merge and restore must agree. Existing name heuristics are incomplete; explicit metadata is a proposal, not implemented. Test old fixtures, decimals, blanks, skipped and partial sessions, extra sets and reload. No live destructive testing.
## Sync
Inspect mergeFields and resolve before changing array/deletion semantics. Do not silently choose a side for real conflicts. Preserve newer edits and unrelated dates. Demo simplification is proposed only. No private examples in GitHub.

## Analysis
PERFORMANCE_ANALYSIS.md defines comparable metrics and missing-data handling. QA_MATRIX.md covers old fixtures and cross-surface consistency. Presence checks are not semantic validation.
