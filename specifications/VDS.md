# Visual Design Specification (VDS)

**Status:** Initial draft — tokens are provisional  
**Version:** 0.1

The VDS is the shared source of truth for the workspace's visual design. All application pages and AI-generated interface changes should reuse these tokens and components.

## Visual direction

A combination of:
- Minimal developer workspace: focused, clear, and efficient.
- Flexible knowledge workspace: adaptable pages and content organization.
- Subtle AI command-center details: useful status, activity, and AI controls without visual clutter.

The result should feel like a modern personal AI workspace: clean, capable, and practical.

## Themes

- Support both dark and light themes.
- Dark is the initial default.
- Provide an obvious theme toggle.
- Use semantic design tokens so components adapt automatically when the theme changes.

## Provisional color tokens

### Dark
- Background: `#111318`
- Surface: `#20232B`
- Elevated surface: `#303541`
- Accent: `#6478E8`
- Primary text: `#F4F5F8`
- Secondary text: `#A1A1AA`

### Light
- Background: `#F4F5F8`
- Surface: `#FFFFFF`
- Accent: `#6478E8`
- Primary text: `#20232B`
- Secondary text: `#646B78`

## Typography

- Primary font: Inter (with system sans-serif fallback).
- Monospace font: JetBrains Mono (with system monospace fallback).
- Use a clear hierarchy for page titles, section headings, body text, labels, and metadata.

## Layout and sizing

- Expanded sidebar: approximately 250px.
- Collapsed sidebar: approximately 68px.
- Main content padding: approximately 28px on desktop.
- Buttons: approximately 36–40px high.
- Inputs: approximately 40px high.
- Card radius: approximately 10px.
- Button radius: approximately 7px.
- Spacing scale: 4px increments.

## Interface principles

- Persistent, collapsible left navigation.
- Central content area.
- Optional contextual right panel where useful.
- Responsive layouts for smaller screens.
- Dense information should remain readable and well grouped.
- Avoid excessive gradients, glow effects, decorative animation, and unnecessary visual noise.
- Prefer consistent reusable components over one-off styling.

## AI design-change rules

- Reuse existing tokens and components wherever possible.
- Do not introduce conflicting colors, typography, spacing, or control styles.
- When a genuinely new pattern is needed, document it here and implement it as a reusable component.
- Global token changes should propagate consistently across the application.
- Significant interface changes should be previewable before being applied.
