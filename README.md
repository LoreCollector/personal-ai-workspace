# Personal AI Workspace

A personal workspace for managing projects, documents, code, tools, prompts, ideas, and reusable workflows, with a roadmap toward secure AI-assisted editing and application management.

## Project specifications

- [Project specification](specifications/PROJECT_SPEC.md)
- [Workspace Editing Specification](specifications/WES.md)
- [Visual Design Specification](specifications/VDS.md)
- [AI control and permissions](specifications/AI_CONTROL_SPEC.md)
- [Cloud storage setup](specifications/CLOUD_STORAGE_SETUP.md)
- [Database migration](supabase/migrations/0001_initial_schema.sql)
- [Security policy](SECURITY.md)

## Implemented application features

- Dashboard and seven resource categories.
- Dark and light themes.
- Search across titles, descriptions, body content, folders, tags, and categories.
- Create and edit resources with folder, tag, and related-resource metadata.
- Pinning, archiving, and sorting.
- Markdown editing with GitHub-flavored Markdown preview.
- Per-resource revision history with restore; the latest 20 saved revisions are retained locally.
- Workspace-wide edit history and cross-resource links.
- Persistent workspace AI instructions, included in context exports.
- Markdown AI-context export for active resources.
- JSON backup export and validated merge import, including revision history, AI instructions, and theme preferences.
- Confirmation before permanent deletion and before discarding unsaved edits.
- Backward-compatible browser-local resource storage.\n- Supabase passwordless email sign-in and private per-user resource synchronization.\n- Explicit merge of browser-local resources into cloud storage without overwriting matching cloud IDs.\n- Cloud synchronization of resource metadata, related-resource links, and revision snapshots.

## Current limitations

- Resource data and preferences are stored in the current browser only. They are not encrypted by this application and do not sync between devices.
- The Supabase schema and setup guide are prepared, but no Supabase project, credentials, authentication, or cloud synchronization is connected.
- File uploads, cross-resource relationships, multi-user sharing, AI provider connections, and AI-controlled application editing are not implemented yet.
- Do not store passwords, API keys, recovery codes, or other secrets in workspace resources.

## Technology

- Next.js / React / TypeScript
- Tailwind CSS
- Vercel deployment
- Supabase PostgreSQL, Auth, and private Storage
- React Markdown and remark-gfm for Markdown preview

## Data safety

Export a JSON backup periodically. Import merges new resource IDs and does not overwrite matching IDs. Cloud migration must be implemented and verified before browser-local storage is retired.
