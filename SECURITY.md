# Security Policy

## Current security posture

This project is an early personal workspace. Resource content, theme preference, and AI instructions are currently stored in browser local storage. Browser-local storage is not encrypted by this application and does not synchronize between devices. Do not store passwords, API keys, recovery codes, or other secrets as workspace resources.

The Supabase schema under `supabase/migrations` is preparatory only. Cloud authentication and synchronization are not yet connected.

## Reporting a vulnerability

Do not publish credentials, personal data, or exploit details in a public issue. Use GitHub's private vulnerability reporting if enabled for this repository, or contact the repository owner privately.

## Development requirements

- Keep all credentials out of source control and client-side bundles.
- Keep database row-level security enabled.
- Use private object storage and per-user authorization.
- Validate all imported data and external tool output.
- Preserve backups before migrations or destructive changes.
- Require explicit approval for destructive operations and production/security configuration changes.
