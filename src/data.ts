import type { Room } from "./types";

export const rooms: Room[] = [
  {
    id: "A101",
    name: "Athena Hall",
    building: "Building A",
    capacity: 120,
    blocked: false,
    equipment: ["projector", "whiteboard", "microphone", "video-conferencing"],
    bookings: [
      { id: "b1", roomId: "A101", start: 9 * 60, end: 10 * 60 + 30, title: "Intro to Algorithms" },
      { id: "b2", roomId: "A101", start: 11 * 60, end: 12 * 60, title: "Faculty Meeting" },
    ],
  },
  {
    id: "B202",
    name: "Tesla Lab",
    building: "Building B",
    capacity: 40,
    blocked: false,
    equipment: ["whiteboard", "lab-benches", "projector"],
    bookings: [
      { id: "b3", roomId: "B202", start: 14 * 60, end: 15 * 60 + 30, title: "Physics Lab" },
    ],
  },
  {
    id: "C303",
    name: "Da Vinci Studio",
    building: "Building C",
    capacity: 25,
    blocked: true,
    equipment: ["projector", "whiteboard"],
    bookings: [],
  },
  {
    id: "D404",
    name: "Curie Room",
    building: "Building A",
    capacity: 60,
    blocked: false,
    equipment: ["whiteboard", "video-conferencing"],
    bookings: [
      { id: "b4", roomId: "D404", start: 10 * 60, end: 11 * 60, title: "Chemistry Seminar" },
    ],
  },
  {
    id: "E505",
    name: "Newton Auditorium",
    building: "Building D",
    capacity: 200,
    blocked: false,
    equipment: ["projector", "microphone", "video-conferencing"],
    bookings: [
      { id: "b5", roomId: "E505", start: 13 * 60, end: 15 * 60, title: "Guest Lecture" },
    ],
  },
];
