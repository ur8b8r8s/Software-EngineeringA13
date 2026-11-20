import type { Equipment } from "./types";

export const MAX_DURATION_MINUTES = 120;
export const DAY_END_MINUTES = 1440;

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  projector: "Projector",
  whiteboard: "Whiteboard",
  microphone: "Microphone",
  "video-conferencing": "Video conferencing",
  "lab-benches": "Lab benches",
};
