export type Equipment =
  | "projector"
  | "whiteboard"
  | "microphone"
  | "video-conferencing"
  | "lab-benches";

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
  equipment: Equipment[];
  bookings: Booking[];
}

export interface Booking {
  id: string;
  roomId: string;
  start: number; // minutes from midnight
  end: number; // minutes from midnight
  title: string;
}

export type ReasonCode =
  | "AVAILABLE"
  | "MISSING_TIME"
  | "OUT_OF_RANGE"
  | "INVALID_INTERVAL"
  | "PAST_START"
  | "MAX_DURATION"
  | "ROOM_BLOCKED"
  | "OVERLAP";

export type Decision =
  | { status: "available"; message: string; reasonCode: "AVAILABLE" }
  | {
      status: "unavailable";
      reason: string;
      detail: string;
      reasonCode: Exclude<ReasonCode, "AVAILABLE">;
    };

export interface ExplanationRequest {
  roomLabel: string;
  selectedStartTime: string;
  selectedEndTime: string;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}
