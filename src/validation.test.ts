import { describe, it, expect } from "vitest";
import { checkAvailability } from "@/validation";
import type { Booking, Room } from "@/types";
import { MAX_DURATION_MINUTES } from "@/constants";

const NOW = 540; // fixed current time: 09:00

const makeRoom = (overrides: Partial<Room> = {}): Room => ({
  id: "room-1",
  name: "Test Room",
  building: "Building T",
  capacity: 10,
  blocked: false,
  equipment: [],
  bookings: [],
  ...overrides,
});

const makeBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: "booking-1",
  roomId: "room-1",
  start: 600, // 10:00
  end: 660, // 11:00
  title: "Existing Meeting",
  ...overrides,
});

describe("checkAvailability", () => {
  // AC1: valid interval, start > current time
  it("T01 accepts a valid future interval in an open room with no bookings", () => {
    const result = checkAvailability(600, 660, NOW, makeRoom(), []);
    expect(result.status).toBe("available");
  });

  it("T02 rejects start equal to end", () => {
    const result = checkAvailability(600, 600, NOW, makeRoom(), []);
    expect(result).toMatchObject({ status: "unavailable", reason: "Start time must be before end time" });
  });

  it("T03 rejects start later than end", () => {
    const result = checkAvailability(660, 600, NOW, makeRoom(), []);
    expect(result).toMatchObject({ status: "unavailable", reason: "Start time must be before end time" });
  });

  it("T04 rejects a negative start time", () => {
    const negative = checkAvailability(-30, 60, NOW, makeRoom(), []);
    expect(negative).toMatchObject({ status: "unavailable", reason: "Time outside 00:00–24:00 range" });
  });

  it("T05 rejects end beyond 1440 minutes", () => {
    const result = checkAvailability(1400, 1450, NOW, makeRoom(), []);
    expect(result).toMatchObject({ status: "unavailable", reason: "Time outside 00:00–24:00 range" });
  });

  it("T06 rejects a start equal to the current time", () => {
    const result = checkAvailability(NOW, 600, NOW, makeRoom(), []);
    expect(result).toMatchObject({ status: "unavailable", reason: "Selected start time is in the past" });
  });

  it("T07 accepts an interval ending exactly at 1440 when start is in the future", () => {
    const result = checkAvailability(1380, 1440, NOW, makeRoom(), []);
    expect(result.status).toBe("available");
  });

  // AC2: maximum 120 minutes
  it("T08 accepts a booking of exactly 120 minutes", () => {
    const result = checkAvailability(600, 720, NOW, makeRoom(), []);
    expect(result.status).toBe("available");
  });

  it("T09 rejects a booking of 121 minutes", () => {
    const result = checkAvailability(600, 721, NOW, makeRoom(), []);
    expect(result.status).toBe("unavailable");
    expect(result.status === "unavailable" && result.reasonCode).toBe("MAX_DURATION");
    expect(result.status === "unavailable" && result.detail).toBe("Booking duration cannot exceed 120 minutes.");
  });

  it("T09a rejects a zero-minute booking request", () => {
    const result = checkAvailability(600, 600, NOW, makeRoom(), []);
    expect(result.status).toBe("unavailable");
  });

  // AC3: blocked room
  it("T10 rejects a valid interval when the room is blocked", () => {
    const result = checkAvailability(600, 660, NOW, makeRoom({ blocked: true }), []);
    expect(result).toMatchObject({ status: "unavailable", reason: "Room is blocked and unavailable" });
  });

  // AC4: overlap rules
  it("T11 rejects a request that overlaps the start of an existing booking", () => {
    const result = checkAvailability(630, 690, NOW, makeRoom(), [makeBooking()]);
    expect(result).toMatchObject({
      status: "unavailable",
      reason: "Time slot overlaps with an existing booking",
    });
  });

  it("T12 rejects a request fully contained within an existing booking", () => {
    const result = checkAvailability(610, 630, NOW, makeRoom(), [makeBooking()]);
    expect(result).toMatchObject({
      status: "unavailable",
      reason: "Time slot overlaps with an existing booking",
    });
  });

  it("T13 accepts a request that starts exactly when an existing booking ends", () => {
    const result = checkAvailability(660, 720, NOW, makeRoom(), [makeBooking()]);
    expect(result.status).toBe("available");
  });

  it("T14 accepts a request that ends exactly when an existing booking starts", () => {
    const result = checkAvailability(570, 600, NOW, makeRoom(), [makeBooking()]);
    expect(result.status).toBe("available");
  });

  it("T15 ignores bookings belonging to a different room", () => {
    const otherRoomBooking = makeBooking({ roomId: "room-2" });
    const result = checkAvailability(630, 690, NOW, makeRoom(), [otherRoomBooking]);
    expect(result.status).toBe("available");
  });

  // Decision-only result: AC5
  it("T16 returns a decision that carries a readable message for both outcomes", () => {
    const available = checkAvailability(660, 720, NOW, makeRoom(), [makeBooking()]);
    const unavailable = checkAvailability(630, 690, NOW, makeRoom(), [makeBooking()]);
    expect(available.status === "available" && available.message.length > 0).toBe(true);
    expect(unavailable.status === "unavailable" && unavailable.reason.length > 0).toBe(true);
  });

  it("T17 does not mutate the room or existing bookings (AC5)", () => {
    const room = makeRoom();
    const bookings = [makeBooking(), makeBooking({ id: "booking-2", start: 780, end: 840 })];
    const roomBefore = structuredClone(room);
    const bookingsBefore = structuredClone(bookings);

    checkAvailability(630, 690, NOW, room, bookings);
    checkAvailability(660, 720, NOW, room, bookings);

    expect(room).toEqual(roomBefore);
    expect(bookings).toEqual(bookingsBefore);
  });

  it("T18 detects overlap with a later booking even when earlier bookings do not conflict", () => {
    const bookings = [
      makeBooking({ id: "b-a", start: 600, end: 630, title: "Early" }),
      makeBooking({ id: "b-b", start: 700, end: 730, title: "Middle" }),
      makeBooking({ id: "b-c", start: 800, end: 830, title: "Late" }),
    ];
    const result = checkAvailability(810, 840, NOW, makeRoom(), bookings);
    expect(result).toMatchObject({ status: "unavailable", reason: "Time slot overlaps with an existing booking" });
    expect(result.status === "unavailable" && result.detail).toContain('"Late"');
  });

  it("T19 keeps the duration limit message in sync with the shared limit", () => {
    const result = checkAvailability(600, 721, NOW, makeRoom(), []);
    expect(result.status === "unavailable" && result.detail).toContain(`${MAX_DURATION_MINUTES} minutes`);
  });
});

type RegressionCase = {
  ac: string;
  name: string;
  start: number;
  end: number;
  room?: Partial<Room>;
  expectedStatus: "available" | "unavailable";
  expectedReason?: string;
  expectedReasonCode?: string;
};

const regressionCases: RegressionCase[] = [
  { ac: "AC1", name: "rejects a start time in the past", start: 480, end: 540, expectedStatus: "unavailable", expectedReason: "Selected start time is in the past" },
  { ac: "AC1", name: "rejects a reversed interval", start: 660, end: 600, expectedStatus: "unavailable", expectedReason: "Start time must be before end time" },
  { ac: "AC2", name: "rejects a 121-minute booking", start: 600, end: 721, expectedStatus: "unavailable", expectedReason: "Booking exceeds 120-minute limit", expectedReasonCode: "MAX_DURATION" },
  { ac: "AC3", name: "rejects a blocked room", start: 600, end: 660, room: { blocked: true }, expectedStatus: "unavailable", expectedReason: "Room is blocked and unavailable" },
  { ac: "AC4", name: "rejects an overlap with an existing booking", start: 630, end: 690, expectedStatus: "unavailable", expectedReason: "Time slot overlaps with an existing booking" },
  { ac: "AC4", name: "accepts a booking touching the end of an existing booking", start: 660, end: 720, expectedStatus: "available" },
  { ac: "AC4", name: "accepts a booking touching the start of an existing booking", start: 570, end: 600, expectedStatus: "available" },
];

describe("AC regression cases", () => {
  it.each(regressionCases)("$ac: $name", ({ start, end, room, expectedStatus, expectedReason, expectedReasonCode }) => {
    const roomFixture = makeRoom(room);
    const bookings = [makeBooking(), makeBooking({ id: "booking-2", start: 780, end: 840 })];
    const roomBefore = structuredClone(roomFixture);
    const bookingsBefore = structuredClone(bookings);

    const result = checkAvailability(start, end, NOW, roomFixture, bookings);

    expect(result.status).toBe(expectedStatus);
    if (expectedReason) expect(result).toMatchObject({ reason: expectedReason });
    if (expectedReasonCode) expect(result.status === "unavailable" && result.reasonCode).toBe(expectedReasonCode);
    expect(roomFixture).toEqual(roomBefore);
    expect(bookings).toEqual(bookingsBefore);
  });
});
