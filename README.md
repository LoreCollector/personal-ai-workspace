# Personal AI Workspace

A personal workspace for managing projects, documents, code, tools, prompts, ideas, and other resources, with a roadmap toward secure AI-assisted editing and application management.

## Project specifications

- [Project specification](specifications/PROJECT_SPEC.md)
- [Workspace Editing Specification (WES)](specifications/WES.md)
- [Visual Design Specification (VDS)](specifications/VDS.md)
- [Cloud storage setup and security](specifications/CLOUD_STORAGE_SETUP.md)
- [Supabase database migration](supabase/migrations/0001_initial_schema.sql)

## Current application features

- Dashboard with seven resource categories.
- Dark and light themes.
- Search across resource titles, descriptions, content, folders, and tags.
- Create and edit resource records.
- Folder labels, tags, pinning, archiving, and sorting.
- JSON backup export and validated import that merges new IDs without overwriting existing records.
- Confirmation before permanent deletion and before discarding unsaved edits.
- Backward-compatible browser storage for existing resource records.

## Current limitations

- Resource data is currently stored in the browser that created it. It is not yet synchronized between devices or browsers.
- The Supabase schema and setup instructions are prepared, but no Supabase project or credentials have been connected.
- Authentication, cloud synchronization, file uploads, rich document editing, AI integration, and application-level AI controls remain future implementation stages.

## Technology

- Next.js / React / TypeScript
- Tailwind CSS
- Vercel deployment
- Supabase PostgreSQL, Auth, and Storage (prepared, not yet connected)

## Security and data ownership

The workspace is designed around user-owned data, private storage, database row-level security, exportability, and reversible AI changes. Do not add service-role keys or other secrets to client-side code or commit them to GitHub.

Before relying on the workspace for important information, export periodic JSON backups. Cloud migration must be implemented and verified before browser-local storage is retired.
