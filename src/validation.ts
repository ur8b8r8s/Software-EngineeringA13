import type { Room, Booking, Decision } from "./types";
import { DAY_END_MINUTES, MAX_DURATION_MINUTES } from "./constants";

export function minutesToLabel(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function labelToMinutes(label: string): number {
  const [h, m] = label.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Evaluate all acceptance criteria without mutating any data (AC5).
 */
export function checkAvailability(
  start: number,
  end: number,
  currentMinutes: number,
  room: Room,
  existing: Booking[]
): Decision {
  // AC1: 0 <= start < end <= 1440 and start > current time
  if (isNaN(start) || isNaN(end)) {
    return {
      status: "unavailable",
      reason: "Missing start or end time",
      detail: "Please enter both a start and end time.",
      reasonCode: "MISSING_TIME",
    };
  }
  if (start < 0 || end > DAY_END_MINUTES) {
    return {
      status: "unavailable",
      reason: "Time outside 00:00–24:00 range",
      detail: `Times must be within 00:00–24:00 (0–${DAY_END_MINUTES} minutes).`,
      reasonCode: "OUT_OF_RANGE",
    };
  }
  if (start >= end) {
    return {
      status: "unavailable",
      reason: "Start time must be before end time",
      detail: "The selected start time is not earlier than the end time.",
      reasonCode: "INVALID_INTERVAL",
    };
  }
  if (start <= currentMinutes) {
    return {
      status: "unavailable",
      reason: "Selected start time is in the past",
      detail: `Start time must be after the current time (${minutesToLabel(currentMinutes)}).`,
      reasonCode: "PAST_START",
    };
  }

  // AC2: reject bookings longer than 120 minutes
  if (end - start > MAX_DURATION_MINUTES) {
    return {
      status: "unavailable",
      reason: `Booking exceeds ${MAX_DURATION_MINUTES}-minute limit`,
      detail: `Maximum booking duration is ${MAX_DURATION_MINUTES} minutes. Your selection is ${end - start} minutes.`,
      reasonCode: "MAX_DURATION",
    };
  }

  // AC3: reject if room is blocked
  if (room.blocked) {
    return {
      status: "unavailable",
      reason: "Room is blocked and unavailable",
      detail: `${room.name} is currently blocked and cannot be booked.`,
      reasonCode: "ROOM_BLOCKED",
    };
  }

  // AC4: reject overlap; touching endpoints allowed
  const roomBookings = existing.filter((b) => b.roomId === room.id);
  for (const b of roomBookings) {
    const overlaps = start < b.end && end > b.start;
    if (overlaps) {
      return {
        status: "unavailable",
        reason: "Time slot overlaps with an existing booking",
        detail: `Overlaps with "${b.title}" (${minutesToLabel(b.start)}–${minutesToLabel(b.end)}). Touching endpoints are allowed.`,
        reasonCode: "OVERLAP",
      };
    }
  }

  return {
    status: "available",
    message: `${room.name} is available from ${minutesToLabel(start)} to ${minutesToLabel(end)}.`,
    reasonCode: "AVAILABLE",
  };
}
