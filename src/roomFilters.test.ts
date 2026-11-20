import { describe, it, expect } from "vitest";
import { filterRooms, parseAttendees, toggleEquipment } from "@/roomFilters";
import { checkAvailability } from "@/validation";
import type { Room } from "@/types";

const makeRoom = (overrides: Partial<Room>): Room => ({
  id: "room",
  name: "Room",
  building: "Building",
  capacity: 10,
  blocked: false,
  equipment: [],
  bookings: [],
  ...overrides,
});

const rooms: Room[] = [
  makeRoom({ id: "small", capacity: 20, equipment: ["whiteboard"] }),
  makeRoom({ id: "large", capacity: 120, equipment: ["projector", "microphone", "whiteboard"] }),
  makeRoom({ id: "blocked", capacity: 200, blocked: true, equipment: ["projector"] }),
];

describe("filterRooms", () => {
  it("F1 keeps rooms whose capacity is greater than or equal to attendees", () => {
    const result = filterRooms(rooms, { attendees: 20, equipment: [] });
    expect(result.map((r) => r.id)).toEqual(["small", "large", "blocked"]);
  });

  it("F1 excludes rooms smaller than the requested attendees", () => {
    const result = filterRooms(rooms, { attendees: 21, equipment: [] });
    expect(result.map((r) => r.id)).toEqual(["large", "blocked"]);
  });

  it("F2 requires every selected equipment item", () => {
    const result = filterRooms(rooms, { attendees: 1, equipment: ["projector", "microphone"] });
    expect(result.map((r) => r.id)).toEqual(["large"]);
  });

  it("F2 with no equipment selected does not exclude any room", () => {
    const result = filterRooms(rooms, { attendees: 1, equipment: [] });
    expect(result).toHaveLength(rooms.length);
  });

  it("F4 returns an empty list when nothing matches", () => {
    const result = filterRooms(rooms, { attendees: 500, equipment: [] });
    expect(result).toEqual([]);
  });

  it("does not mutate the rooms or their equipment arrays", () => {
    const before = structuredClone(rooms);
    const equipment = ["projector"] as const;
    filterRooms(rooms, { attendees: 50, equipment: [...equipment] });
    expect(rooms).toEqual(before);
  });
});

describe("F3 blocked rooms", () => {
  it("a blocked room that passes the filters is still reported unavailable", () => {
    const [blocked] = filterRooms(rooms, { attendees: 1, equipment: ["projector"] }).filter((r) => r.blocked);
    const result = checkAvailability(600, 660, 540, blocked, []);
    expect(result.status).toBe("unavailable");
  });
});

describe("parseAttendees", () => {
  it.each([
    ["42", 42],
    ["1", 1],
    ["", 1],
    ["0", 1],
    ["-3", 1],
    ["abc", 1],
  ])("parses %j as %i", (input, expected) => {
    expect(parseAttendees(input)).toBe(expected);
  });
});

describe("toggleEquipment", () => {
  it("adds an item that is not selected", () => {
    expect(toggleEquipment(["projector"], "microphone")).toEqual(["projector", "microphone"]);
  });

  it("removes an item that is already selected without mutating the input", () => {
    const selected = ["projector", "microphone"] as const;
    const result = toggleEquipment([...selected], "projector");
    expect(result).toEqual(["microphone"]);
    expect(selected).toEqual(["projector", "microphone"]);
  });
});
