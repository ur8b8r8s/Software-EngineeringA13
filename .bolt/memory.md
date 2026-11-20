# Project memory

## Product intent & audience

- Scheduling/booking application with availability and overlap rules (AC1–AC5).
- Includes an LLM-powered explanation system that generates human-readable explanations for booking/availability outcomes (e.g., why a slot is blocked or available).
- No authentication, no database, no personal data, no browser API keys — fully offline/deterministic mock LLM adapter.

## Brand personality & voice

- Production-grade quality; polished and non-generic UI per global design instructions.

## Visual design & UX direction

- React + Vite + TypeScript + Tailwind CSS + Lucide React icons.
- `@/` path alias maps to `src/` (e.g., `@/components/Foo`).
- No additional UI/theme/icon packages beyond what the template provides.

## Decisions, constraints & rationale

- **Reason codes:** Eight allowed `ReasonCode` values enforced via a runtime allowlist (`REASON_CODES` + `isValidReasonCode()`) in `src/explanation.ts`. Unknown/invalid reason codes cause `sanitizeStructuredRequest` to return `null`; fallback lookups always use a validated code (defaulting to `"AVAILABLE"`).
- **Output limit:** Model output capped at 480 characters; overlong output triggers fallback.
- **Fallback explanations:** `getFallbackExplanation` returns generic available-text for unknown keys instead of `undefined`. Malformed-input path in `src/mockLlm.ts` derives reason code via `isValidReasonCode()`.
- **Control-char sanitization:** Switched from control-char regex to char-by-char stripping to satisfy `no-control-regex` lint rule.
- **Test/sim injection:** `requestExplanation` accepts optional `ExplanationOptions` (`latencyMs`, `timeoutMs`, `throwError`, `mockOutput`) with safe production defaults so real callers are unaffected.
- **Booking/overlap rules are stable** and must not be altered by unrelated changes.
- **Test suite:** Vitest; 68 tests passing (7 added for F1/F2). Typecheck (`tsc --noEmit`), lint (`eslint .`), and build (`vite build`) all clean.

## Open questions & assumptions

- Real LLM integration is not present; mock adapter is the sole provider. If real integration is added, validation and fallback patterns should carry over.
- The 480-character output limit and eight reason codes are current constants; future expansion would require allowlist and fallback updates.