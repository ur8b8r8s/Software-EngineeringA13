import { describe, it, expect } from "vitest";
import { rooms } from "@/data";

describe("room catalog", () => {
  it("contains at least four rooms with unique ids", () => {
    expect(rooms.length).toBeGreaterThanOrEqual(4);
    expect(new Set(rooms.map((r) => r.id)).size).toBe(rooms.length);
  });

  it("gives each room its own bookings array tagged with that room's id", () => {
    expect(new Set(rooms.map((r) => r.bookings)).size).toBe(rooms.length);
    for (const room of rooms) {
      for (const booking of room.bookings) {
        expect(booking.roomId).toBe(room.id);
      }
    }
  });

  it("gives every room a name, capacity, equipment list and blocked flag", () => {
    for (const room of rooms) {
      expect(room.name.length).toBeGreaterThan(0);
      expect(room.capacity).toBeGreaterThan(0);
      expect(Array.isArray(room.equipment)).toBe(true);
      expect(typeof room.blocked).toBe("boolean");
    }
  });
});
