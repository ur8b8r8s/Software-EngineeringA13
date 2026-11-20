import type { Equipment, Room } from "./types";

export interface RoomFilters {
  attendees: number;
  equipment: Equipment[];
}

export function parseAttendees(input: string): number {
  return Math.max(1, Number.parseInt(input, 10) || 1);
}

export function filterRooms(rooms: Room[], filters: RoomFilters): Room[] {
  return rooms.filter(
    (room) =>
      room.capacity >= filters.attendees &&
      filters.equipment.every((item) => room.equipment.includes(item))
  );
}

export function toggleEquipment(selected: Equipment[], item: Equipment): Equipment[] {
  return selected.includes(item)
    ? selected.filter((current) => current !== item)
    : [...selected, item];
}
