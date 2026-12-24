# Personal AI Workspace — Project Specification

**Status:** Initial foundation  
**Version:** 0.3  
**Repository:** LoreCollector/personal-ai-workspace

## 1. Purpose

A persistent, cloud-hosted personal workspace for storing, organizing, editing, and managing projects, documents, code, tools, prompts, ideas, lists, AI outputs, and other resources.

The workspace must be editable both manually and through AI. AI should eventually be able to modify stored content and, with safeguards, the application itself: pages, navigation, layouts, components, styles, resource types, and functionality.

## 2. Guiding principles

- The user owns and controls their data.
- Manual editing remains available for every resource.
- AI can make meaningful changes, with permissions and safeguards.
- Important changes are previewable, documented, versioned, and reversible.
- Data should be exportable and portable.
- The system should be modular and extensible to additional AI providers.
- Secrets and production infrastructure must not be exposed to unrestricted AI operations.

## 3. Core architecture

1. **Frontend:** Next.js and React, with a reusable component system and centralized design tokens.
2. **Information and storage:** PostgreSQL for structured data and object storage for uploaded files.
3. **AI control:** A permissioned layer for searching, creating, editing, reviewing, and eventually changing the application.

Initial platform choices:
- Next.js / React
- Tailwind CSS
- Supabase PostgreSQL, Auth, and Storage
- Monaco Editor for code resources
- GitHub for source control
- ChatGPT as the first AI integration, with future provider and MCP support

## 4. Main workspace areas

- Home dashboard
- Projects
- Documents
- Code library
- Tools and applications
- Lists and checklists
- Ideas
- Prompts and AI outputs
- AI instructions
- Edit history
- Settings

## 5. Resource types

The system should support projects, documents, notes, code, tools, prompts, AI outputs, ideas, lists, checklists, images, attachments, and user-defined resource types.

Each resource should support appropriate metadata, tags, links to related resources, timestamps, and version history.

## 6. Project environments

A project may contain an overview, documents, code, ideas, features, tasks, checklists, progress information, related resources, project-specific AI instructions, and an activity/history view.

## 7. AI capabilities

AI capabilities should grow in stages:
1. Search and read workspace resources.
2. Create resources and edit existing content.
3. Propose changes and show previews.
4. Apply approved changes and preserve version history.
5. Modify application configuration, navigation, layouts, components, and features through controlled workflows.
6. Validate, preview, deploy, and roll back application changes.

AI operations should use structured actions and explicit permissions. Destructive, security-sensitive, or production-impacting changes require stronger confirmation.

## 8. AI context packages

Users should be able to assemble a portable context package containing selected project summaries, relevant documents, status, code references, tasks, project instructions, and applicable workspace specifications. Packages should be easy to provide to ChatGPT or another AI.

## 9. Application structure

The application should separate:
- Workspace content and resource editing.
- Application configuration and interface editing.
- AI permissions, actions, review, and audit history.

The specifications in `specifications/` are authoritative project references and should evolve alongside the implementation.

## 10. Development roadmap

1. Foundation: repository, Next.js application, navigation, dashboard, themes, and design system.
2. Resource management: database, projects, resource editors, uploads, search, and tags.
3. Standards: WES, VDS, templates, and project instructions.
4. AI integration: read, search, create, edit, previews, permissions, and history.
5. Application control: AI-managed layouts, navigation, components, features, code changes, and deployment safeguards.
6. Expansion: MCP, other AI providers, advanced search, and automation.
