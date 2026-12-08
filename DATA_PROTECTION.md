# Athlete HQ — Permanent data protection requirements

Data integrity takes priority over features, design, and release schedules.

- Never automatically delete, reset, overwrite, or fabricate real training records. Preserve original dates, exercise names, actual values, notes, completion state, recovery entries and profile data.
- Keep real and demo data isolated. Test destructive operations only with fictional fixtures, never live athlete records.
- Preserve local storage keys, cloud account ownership, database access controls, and historical schema compatibility. Cache updates must not clear persistent storage.
- Plan edits must not rewrite historical actual results. UI and logging changes must continue to read older records correctly, without silently inventing missing values.
- Before any storage, schema, or sync change, assess compatibility, obtain a verified recoverable backup, and test migration and restoration on isolated copies. Require explicit approval for destructive operations. Do not proceed when safeguards cannot be verified.
- Test offline saving, reload, cross-device synchronization, conflict handling, and preservation of existing records before promoting data-affecting changes. Do not silently resolve real conflicts by discarding records.
- Report verification gaps accurately; a source commit is not proof of live behavior or data integrity. Do not claim guaranteed zero risk.
- Keep a rollback path for code releases; rolling back code must not roll back or erase user records.
- Never commit private athlete records, credentials, or personal backups to the public repository.

Release checklist: identify data-affecting paths; verify compatibility and appropriate backups; test with isolated fixtures; verify deployment and preservation where possible; disclose unverified checks.

## Documentation-only and private-context boundary
Documentation changes must not query athlete payloads unnecessarily, mutate the database, change runtime code, or publish individual goals, medical information, logs, identifiers or backups. Schema inspection alone does not prove record integrity or restore capability. Preserve clinician restrictions and coach-approved participation boundaries in authorized private context; do not infer clearance from a date. Use synthetic examples for all public tests. A backup must be independently readable and restoration verified on isolated copies before any live data-affecting change.

## Incident and migration
DATA_SAFETY_RUNBOOK.md defines threat model, pre-change gate and isolated recovery. Stop data-affecting work if recoverability is unverified.
