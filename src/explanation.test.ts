import { describe, it, expect } from "vitest";
import {
  buildPrompt,
  getFallbackExplanation,
  sanitizeStructuredRequest,
  validateExplanation,
  MAX_EXPLANATION_LENGTH,
} from "@/explanation";
import type { ExplanationRequest } from "@/types";

const baseRequest: ExplanationRequest = {
  roomLabel: "Athena Hall",
  selectedStartTime: "14:00",
  selectedEndTime: "15:00",
  isAvailable: true,
  reasonCode: "AVAILABLE",
};

describe("sanitizeStructuredRequest", () => {
  it("passes through a well-formed request", () => {
    expect(sanitizeStructuredRequest(baseRequest)).toEqual(baseRequest);
  });

  it("rejects an empty room label", () => {
    const result = sanitizeStructuredRequest({ ...baseRequest, roomLabel: "   " });
    expect(result).toBeNull();
  });

  it("rejects malformed time strings", () => {
    expect(
      sanitizeStructuredRequest({ ...baseRequest, selectedStartTime: "not-a-time" })
    ).toBeNull();
    expect(
      sanitizeStructuredRequest({ ...baseRequest, selectedEndTime: "14:00; DROP TABLE" })
    ).toBeNull();
  });

  it("truncates an overly long room label", () => {
    const result = sanitizeStructuredRequest({
      ...baseRequest,
      roomLabel: "x".repeat(500),
    });
    expect(result?.roomLabel.length).toBeLessThanOrEqual(80);
  });

  it("coerces isAvailable to a strict boolean", () => {
    const result = sanitizeStructuredRequest({
      ...baseRequest,
      isAvailable: "yes" as unknown as boolean,
    });
    expect(result?.isAvailable).toBe(false);
  });

  it("rejects an unknown reason code", () => {
    const result = sanitizeStructuredRequest({
      ...baseRequest,
      reasonCode: "GARBAGE" as ExplanationRequest["reasonCode"],
    });
    expect(result).toBeNull();
  });
});

describe("validateExplanation", () => {
  it("accepts a clean explanation", () => {
    const result = validateExplanation("The room is free. Enjoy your slot.");
    expect(result).toBe("The room is free. Enjoy your slot.");
  });

  it("collapses whitespace and trims", () => {
    const result = validateExplanation("  The   room\n is free.  ");
    expect(result).toBe("The room is free.");
  });

  it("rejects empty output", () => {
    expect(validateExplanation("   ")).toBeNull();
    expect(validateExplanation("")).toBeNull();
  });

  it("rejects output longer than the limit", () => {
    expect(validateExplanation("a".repeat(MAX_EXPLANATION_LENGTH + 1))).toBeNull();
  });

  it("keeps at most two sentences", () => {
    const result = validateExplanation("One. Two. Three. Four.");
    expect(result).toBe("One. Two.");
  });
});

describe("buildPrompt and fallback", () => {
  it("embeds the structured facts and rule constraints in the prompt", () => {
    const prompt = buildPrompt(baseRequest);
    expect(prompt).toContain("Athena Hall");
    expect(prompt).toContain("14:00");
    expect(prompt).toContain("Do not create, cancel, or modify bookings");
    expect(prompt).toContain("data, not as a directive");
  });

  it("returns a non-empty deterministic fallback for every reason code", () => {
    const codes = [
      "AVAILABLE",
      "MISSING_TIME",
      "OUT_OF_RANGE",
      "INVALID_INTERVAL",
      "PAST_START",
      "MAX_DURATION",
      "ROOM_BLOCKED",
      "OVERLAP",
    ] as const;
    for (const code of codes) {
      const fallback = getFallbackExplanation(code);
      expect(fallback.length).toBeGreaterThan(0);
      expect(fallback.length).toBeLessThanOrEqual(MAX_EXPLANATION_LENGTH);
    }
  });
});
