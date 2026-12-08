# Decision register and feedback history
Record date/release, request, decision, rationale, scope, verification and superseded decisions. This reconstructed register is incomplete; never invent historical feedback.
- Data protection: user repeatedly emphasized real records must never be lost or interfered with by updates. Highest priority. No temporary real reset. Demo and real isolated.
- Guides: user rejected cartoon diagrams and duplicate Back buttons. Wants real exercise photos, exact instructions, reusable library and links. Photo coverage not fully verified.
- Design: user prefers existing purple theme, blue plan cards, natural compact layout and polished native-like feel. Avoid clutter, especially rationale panels.
- Motion 1.85–1.86: first preview too subtle; enhanced motion requested. Demo-first experiment. User approved promotion in 1.90.
- Motion 1.87: Overview and Add Set must animate locally, not replay unrelated top animations. Remove accidental extra sets. Result Status needed polish.
- Layout 1.88: remove control looked unnatural below set number; move to right. Status too large, 'as planned' wording awkward. Previous and Complete buttons too close; separate and balance.
- Navigation 1.89: user reported random scroll positions when changing exercises. New pages top; local interactions preserve position. Both modes.
- Logging 1.91: user requested no weight for unweighted core and all analogous exercises. Unit-aware guided logging. User subsequently reported today's workout appeared to log correctly; not proof of analytics or sync correctness.
- Planner 1.92: paired emojis should fit naturally; Today label only actual date. User considered status redundant with Complete & Next. Remove selector, infer completion from actual logged sets, provide explicit skip.
- Cloud conflict: user encountered sample set conflict. Proposed local-only demo sync and clearer values in conflict UI; not implemented. Do not change real sync casually.
- Documentation: user wants extremely detailed living handoff, including training philosophy, preferences, goals and exact development workflow. Maintain after every meaningful change. Public repo excludes private details.
## Future decisions
Append new approved preferences and rejected approaches. Do not erase rationale when superseding. Clearly distinguish user approval from agent proposal. If user changes preference, record new decision and mark old one superseded.

## Recovered decisions (2026-12-07)
- Extra Training boundary: explicit user instruction to record extra reps, load and sets in ordinary planned exercise results; whole additional workouts once at Session Review. Existing session-level requirement clarified; source behavior needs regression verification.
- Backup & Recovery: user accepted Settings integration, with existing storage/sync and standalone recovery preserved. Source implementation exists; live authenticated export unverified.
- UI: mobile-first, compact consistent cards, theme-aware styling, minimal scrolling and clear touch controls reaffirmed.
- Legacy spreadsheet workflow: retain Excel and Google Sheets compatibility where practical when maintaining spreadsheet artifacts; prioritize portable formulas, collaboration in Sheets and downloadable backups in Excel. Not a mandate to implement new spreadsheet features in the PWA.
- Documentation: consolidate expanded knowledge on main; preserve runtime and real data. No new runtime feature approved by this task.

## Knowledge schema 2
User requested interconnected manuals, structured index, research and performance analysis, QA and continuity. Documentation-only scope; procedures are not runtime implementation.
