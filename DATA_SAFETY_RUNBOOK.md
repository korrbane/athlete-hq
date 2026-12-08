# Data safety runbook
Threats: wrong mode/date/account, accidental reset, stale device, incomplete sync, array deletion conflict, incompatible schema, old cached app, failed export, wrong restore format, unauthorized access.
## Gate
Trace all readers/writers and keys; verify ownership/RLS using isolated accounts. Obtain independently readable recoverable backup covering relevant cloud and local-only data; validate scope and restoration on isolated copies. Stop storage changes if unavailable. Never publish backups or identifiers.
## Migration/conflicts
Preserve dates, actuals, notes and profile. Compare base/local/remote and surface real conflicts. Deletion needs explicit intent and durable cross-device semantics; tombstones are proposed, not implemented. Migration must be idempotent, backward compatible or gated, tested with old/new clients, interruptions and rollback. Code rollback must not revert records.
## Incident
Stop writes if corruption suspected; preserve device storage. Record symptoms/version privately; export local and cloud separately. Compare scope/freshness without overwriting. Independent recovery export is not main restore import. Escalate security issues to authorized owner.
## Future
Historical snapshots and selective restore pending. Proposed append-only snapshots with ownership, timestamps, integrity and retention; preview exact differences, preserve newer/unrelated records, explicit confirmation and pre-restore backup. Test duplicate, interrupted and wrong-account restore on copies. Cloud sync is not historical backup.
