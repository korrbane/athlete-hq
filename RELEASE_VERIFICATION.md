# Release and verification guide
## Evidence levels
Proposed: idea only. Approved: user accepted scope. Implemented: source change exists. Tested: record exact fixture/device and outcome. Published: independently verify served version. These are distinct, not interchangeable.
## Documentation-only transaction
Read latest main head and relevant files; reconcile conflicts; preserve historical decisions; review new text for private information and unsupported claims; validate referenced files and JSON; compare runtime blob SHAs; commit only documentation using non-forced update; re-read main and verify changed paths. No runtime version bump, database writes or deployment claim.
## Runtime release gates
Identify affected surfaces and data risk. For storage/sync changes require recoverable backup and isolated restore/migration tests. Test syntax and fictional fixtures, mobile/desktop and both modes, themes, navigation, inputs, timer behavior, offline/reload, sync/conflicts and update controls as applicable. Increment visible/internal version, changed script references and service worker cache. Verify deployed version separately; report gaps and provide version-specific link. Roll back code narrowly without reverting records.
## Evidence record template
Request; approved scope; source commit; changed paths; data impact; backup evidence if required; exact tests and outcomes; device/browser; deployment evidence; unresolved gaps; rollback path. Never mark a check passed merely because code exists.
## Baseline gaps
Beta 1.93 source observed; no comprehensive live browser suite or authenticated emergency export verification. Historical backups and selective restore pending. Documentation-only work can proceed without these tests because runtime and data are unchanged.

## QA evidence
Use QA_MATRIX.md IDs and record actual outcomes. SYSTEM_REFERENCE.md is source evidence only. Documentation checks references, JSON, diff and runtime hashes.
