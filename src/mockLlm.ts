import type { ExplanationRequest } from "@/types";
import {
  buildPrompt,
  getFallbackExplanation,
  isValidReasonCode,
  sanitizeStructuredRequest,
  validateExplanation,
} from "@/explanation";

const MOCK_LATENCY_MS = 600;
const TIMEOUT_MS = 3000;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * MOCK LLM ADAPTER — clearly labeled.
 *
 * This is NOT a real language model. It is a deterministic stand-in that
 * simulates an async LLM call (latency, timeout, error, missing key) so the
 * rest of the app can be built against a stable interface. Replace
 * `mockExplain` with a real provider call without touching App.tsx.
 *
 * Guarantees:
 * - Never decides availability. It only receives the checker's verdict.
 * - Never creates, cancels, or modifies bookings.
 * - Treats all structured input as untrusted data (sanitized before use).
 * - On timeout, error, or unavailable key: returns a safe deterministic
 *   fallback explanation from the rule-based checker without altering status.
 */
export interface ExplanationResult {
  explanation: string;
  usedFallback: boolean;
}

export interface ExplanationOptions {
  /** Override mock latency in ms (tests). Defaults to 600. */
  latencyMs?: number;
  /** Override the adapter timeout in ms (tests). Defaults to 3000. */
  timeoutMs?: number;
  /** Force the mock backend to throw (tests). */
  throwError?: boolean;
  /** Override the mock backend's raw output before validation (tests). */
  mockOutput?: string;
}

export async function requestExplanation(
  request: ExplanationRequest,
  options: ExplanationOptions = {}
): Promise<ExplanationResult> {
  const { latencyMs = MOCK_LATENCY_MS, timeoutMs = TIMEOUT_MS, throwError = false, mockOutput } = options;

  // Untrusted input: sanitize before any downstream use.
  const safe = sanitizeStructuredRequest(request);
  if (!safe) {
    const fallbackCode = isValidReasonCode(request.reasonCode) ? request.reasonCode : "AVAILABLE";
    return { explanation: getFallbackExplanation(fallbackCode), usedFallback: true };
  }

  const prompt = buildPrompt(safe);

  try {
    const raw = await Promise.race([
      mockExplain(prompt, safe, { latencyMs, throwError, mockOutput }),
      wait(timeoutMs).then(() => {
        throw new Error("timeout");
      }),
    ]);
    const validated = validateExplanation(raw);
    if (!validated) {
      return { explanation: getFallbackExplanation(safe.reasonCode), usedFallback: true };
    }
    return { explanation: validated, usedFallback: false };
  } catch {
    // Timeout or error: deterministic fallback, booking status untouched.
    return { explanation: getFallbackExplanation(safe.reasonCode), usedFallback: true };
  }
}

// Deterministic mock backend — no network, no API keys, no personal data.
async function mockExplain(
  prompt: string,
  request: ExplanationRequest,
  options: { latencyMs: number; throwError: boolean; mockOutput?: string }
): Promise<string> {
  await wait(options.latencyMs);
  if (options.throwError) throw new Error("simulated provider failure");
  if (!prompt) throw new Error("empty prompt");
  if (options.mockOutput !== undefined) return options.mockOutput;
  const { selectedStartTime, selectedEndTime, isAvailable } = request;
  if (isAvailable) {
    return `The selected room is free from ${selectedStartTime} to ${selectedEndTime}, so this slot can be used as planned. No existing booking conflicts with this time.`;
  }
  return `The selected room is not available from ${selectedStartTime} to ${selectedEndTime} because the availability rules were not met. Adjust the time or choose a different room and check again.`;
}
