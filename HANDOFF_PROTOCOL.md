# New-agent onboarding and living documentation protocol
## Start here
Read AGENTS.md and every referenced handbook, then inspect current source and latest commits. Determine latest deployed version separately from latest commit. Read relevant private project context only with authorized access. Do not assume a new chat has full transcript, account memory, connected tools or database permissions. Never publish private details to compensate for missing context.
## Working agreement
When user asks to add/fix something, implement in repository if authorized and feasible, not merely propose a mockup. For experimental design use demo first; promote only after approval. General bug fixes may apply both modes, disclose scope. Preserve existing approved behavior. Ask one essential question only when necessary. For screenshots, address every named issue and inspect actual selectors/markup. Do not promise background work or claim live verification without evidence.
## Documentation transaction
Every meaningful change must update CHANGELOG.md and relevant handbook(s), including new preference, rationale, scope, implementation status, testing and remaining risks. Update PROJECT_CONTEXT.md current version and OPEN_WORK.md. Documentation-only changes need no app version bump. Before final response verify documentation commits succeeded; disclose omissions. If a release cannot be tested, label it unverified. Never overwrite historical decisions without recording supersession.
## Handoff snapshot template
Current version and deployment evidence; latest user request; approved preferences; affected files and commits; data impact; actual tests; unresolved issues; next recommended step; private context needed. Keep public snapshot free of personal data, secrets and actual logs.
## Release rollback
Prefer narrow code revert over broad rollback. Preserve records and storage keys. If storage changes are involved, rollback must be tested against copies and must not discard records created after release. Do not revert user data as part of reverting UI.
## Communication
Give concise release link, changes, scope, data impact and honest verification limitations. Distinguish implemented from planned. User prefers polished, complete changes and continuity; avoid repeatedly explaining known context. Do not imply perfect memory or guaranteed safety.

## Consolidation and source precedence
Start with KNOWLEDGE_INDEX.md after AGENTS.md. Use CONTEXT_AUDIT.md as dated evidence, not a claim of complete memory. Current source establishes implementation; user-approved decisions establish intended behavior; tests establish observed behavior. Resolve discrepancies explicitly. Do not silently promote proposals. When updating main, read the latest head, review the documentation diff, preserve unrelated files, and use a non-forced update. Re-read committed files and compare runtime blobs. Documentation-only changes need no application version bump. Keep private athlete context outside public GitHub.

## Governance
KNOWLEDGE_GOVERNANCE.md defines authority, task paths and transaction fields. Maintain knowledge-manifest.json and preserve superseded decisions.

## Universal entry point
AGENT_INITIALIZATION.md is the canonical initialization workflow; follow it after AGENTS.md and maintain it with changes to mandatory requirements.
