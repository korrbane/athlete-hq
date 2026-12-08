# Backup and recovery requirements
Status: Beta 1.93 settings and standalone read-only export implemented in source; live deployment and authenticated export unverified. Historical snapshots and selective restoration pending. Existing local storage, cloud sync and JSON export remain unchanged.
## Independent access
Provide Settings > Backup & Recovery, a standalone recovery page independent of main app scripts and service worker, and documented private Supabase dashboard access. Downloadable JSON snapshots must be readable outside the app. Never publish athlete records in GitHub. Standalone recovery must authenticate the owner and enforce RLS; no privileged keys in browser.
## Implementation gates
Before live storage changes, obtain verified recoverable backup and test on isolated fixtures. Add append-only historical snapshots of synchronized changes, preserve pre-edit/deletion versions, verify ownership, integrity, retention and storage limits. Avoid silent failures and distinguish local-only from cloud-backed records. Do not claim protection for unsynchronized data. Restore preview must show exact differences and preserve newer/unrelated records; require explicit confirmation and pre-restore backup. Test restore on isolated copies before enabling writes. Recovery page should initially be read-only/export-only. Verify access when main app is unavailable. Document actual tests and limitations.
## Existing emergency access
If main app fails, sign in to the private Supabase dashboard at https://supabase.com/dashboard/project/yfeckiftqlrwicdpktjn and use Table Editor to inspect/export athlete_entries and athlete_profiles if authorized. Do not edit/delete rows during recovery. Previously downloaded athlete-hq-backup.json files can be opened independently in a text editor. Cloud sync is not historical backup; unsynced device records may not be present.

## Standalone export implementation
recovery.html is committed: https://korrbane.github.io/athlete-hq/recovery.html . Uses independent nonpersistent sign-in and owner-filtered read-only queries; exports a separate emergency JSON format, not a main-app import file. No database writes. Deployment and authenticated browser export not verified. Historical snapshots and restore remain pending.

Beta 1.93 integrates export and emergency recovery in Settings. Service worker bypasses recovery.html navigation. Existing restore remains replacement-only, under Advanced options; historical snapshots and selective restore pending. No storage changes. Browser verification pending.

## Operational recovery checklist
If the main app fails, avoid clearing browser storage. Check independent recovery page or authorized dashboard; export available cloud records and preserve any existing local backup separately. Cloud export may omit unsynchronized device data. Label snapshot source and date privately. Validate JSON readability and scope without editing records. Do not import an emergency export into the replacement-only main restore flow. Before future selective restore, test preview, ownership, duplicate handling, newer-record preservation, interruption and rollback with synthetic fixtures. Never claim a verified backup based solely on an export button.

## Verification
Use DATA_SAFETY_RUNBOOK.md and QA_MATRIX.md for isolated restore and independent access tests. Successful export is not verified restoration.
