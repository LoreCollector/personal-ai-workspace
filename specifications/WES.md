# Workspace Editing Specification (WES)

**Status:** Initial draft  
**Version:** 0.1

The WES defines how workspace resources are named, structured, formatted, edited, linked, versioned, and maintained. It applies to both manual and AI-assisted changes.

## Resource structure

Resources should have, where applicable:
- A stable unique identifier.
- A clear title and resource type.
- A body or structured content payload.
- Optional summary and description.
- Tags and folders or project associations.
- Links to related resources.
- Created and modified timestamps.
- Version history and change attribution.

## Editing rules

- Preserve existing content unless the requested change requires modifying it.
- Prefer targeted edits over rewriting entire resources.
- Do not silently discard information, metadata, links, or attachments.
- Keep formatting consistent with the resource type.
- Explain or record substantial structural changes.
- Distinguish user-authored content from AI-generated content when useful.
- Support manual editing regardless of AI integration status.

## Naming and organization

- Use descriptive, human-readable titles.
- Use predictable resource types and consistent metadata.
- Avoid duplicate resources when an existing resource can be updated.
- Allow resources to belong to projects and to link across projects.

## Versioning and safeguards

- Maintain revision history for meaningful changes.
- Record who or what made a change, when it occurred, and a concise change summary.
- Support restoring a previous revision.
- Preview bulk edits and destructive operations before applying them.
- Require confirmation before permanent deletion or other destructive changes.

## AI context and portability

- Allow selected resources to be exported together as a context package.
- Include relevant project instructions and applicable specifications.
- Prefer common, portable formats such as Markdown, JSON, and original uploaded files.
