# Shared Demo Account Sandbox Instead of Ephemeral Guest Users

Portfolio visitors and recruiters need immediate access to NALAR's authenticated features (**Meal**, **Favorite**, **WeighIn**, and **Suggestion**) without an invite code, so we provide a single one-click **Demo Account** seeded idempotently with 14 days of realistic Indonesian meals and morning weigh-ins plus a manual reset action. Because visitors share this account on a \$0 Neon free-tier database, destructive account mutations (permanent deletion, password change, and storing a personal BYOK Gemini key) are blocked with HTTP 403 while meal logging, editing, favorites, and weigh-ins work live against Postgres.

## Considered Options

- **Shared Demo Account sandbox (chosen):** Keeps zero per-visitor row bloat in Neon, preserves zero-friction 1-click entry, and stays easy to reset, at the cost of concurrent visitors occasionally seeing each other's temporary edits until reset.
- **Ephemeral per-visitor user rows:** Isolates each visitor cleanly, but invites bots/visitors to accumulate unbounded orphan user and meal rows inside Neon free-tier storage unless a scheduled cleanup job runs reliably.
- **Static read-only showcase without DB:** Prevents broken shared state, but breaks real Playwright/end-to-end interactive behavior such as logging, editing, undoing meals, and deleting weigh-ins.

## Consequences

- Server endpoints for account deletion, AI key management, and password change must enforce `!isDemoAccount(session)` consistently before processing writes.
- First deployment to an empty Neon database auto-seeds the **Demo Account** automatically on first click without requiring an out-of-band CLI step.
