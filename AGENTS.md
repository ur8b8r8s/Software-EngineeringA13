## Project
Smart Campus room availability checker; fictional data, built with React and TypeScript. The catalog contains five rooms (see src/data.ts), not a single room.

## Constraints
Preserve AC1–AC6 behavior and the existing user interface. No backend, user login, or database booking creation. No secrets or API keys. No external deployments or third-party service calls.

## Acceptance Criteria
- AC1: Valid interval — 0 ≤ start < end ≤ 1440, and start must be after the current time.
- AC2: Maximum booking duration is 120 minutes.
- AC3: Room must not be blocked.
- AC4: No overlap with existing bookings; touching endpoints are allowed.
- AC5: Read-only check — no data is saved, created, or mutated.
- AC6: Responsive UI feedback — the decision panel updates immediately on input changes and remains in sync with the selected room, time, and filters.

## Engineering rules
Prefer pure functions and minimal changes; use at most one justified pattern (e.g., shared constants module or extracted hook). Do not mutate booking fixtures; keep responsive UI feedback.

## Verification
Run existing tests via the test runner and add focused regression tests for validation rules. All tests must pass before proposing acceptance. Report changed files, rationale, and test evidence.