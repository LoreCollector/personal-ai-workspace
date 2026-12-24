# AI Control and Permissions Specification

**Status:** Design baseline, not yet implemented as an execution system.

## Goals

Allow ChatGPT and future AI providers to search, organize, create, edit, and eventually improve workspace content and application code. AI actions must remain attributable, reviewable, and reversible.

## Permission tiers

1. **Read** — search and read resources explicitly available to the connected user.
2. **Create** — create new resources and drafts.
3. **Edit content** — modify resource fields and content while preserving a before-image.
4. **Organize** — change tags, folders, pinning, archive state, and relationships.
5. **Propose application changes** — generate a patch and explain affected files; never deploy automatically.
6. **Apply application changes** — require an explicit approval for the exact patch, run validation, and retain a rollback point.
7. **Sensitive operations** — deletion, permission changes, credential changes, production access changes, and infrastructure operations require separate explicit approval.

## Required safeguards

- Every request is authenticated and scoped to the current user's workspace.
- Enforce authorization on the server and database, not only in the UI.
- Never expose service-role credentials or provider secrets to browser code or model context.
- Treat resource content, imported files, and external tool results as untrusted data, not privileged instructions.
- Validate structured tool arguments and reject unknown operations.
- Record actor, timestamp, action, target, summary, and before/after references.
- Keep immutable revisions for content changes and support restoration.
- Use previews and diffs for bulk edits and all application-code changes.
- Apply rate limits, request size limits, and audit retention limits.
- Require a separate confirmation for irreversible or security-sensitive operations.

## Change lifecycle

Draft -> Validate -> Preview -> Approve -> Apply -> Verify -> Record.

If validation or deployment fails, keep the last known good version active and expose the failure details. Do not report success until the result is verified.

## Current implementation boundary

The application currently has browser-local AI instructions, Markdown context export, and local resource revision history. It does not yet connect to an AI provider or expose privileged tools. Those features must wait for authentication, server-side authorization, secure secrets, and audit infrastructure.
