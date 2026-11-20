import { Check } from "lucide-react";
import { EQUIPMENT_LABELS } from "@/constants";
import type { Equipment } from "@/types";

const EQUIPMENT_ITEMS = Object.keys(EQUIPMENT_LABELS) as Equipment[];

interface RoomFilterPanelProps {
  attendeesInput: string;
  onAttendeesChange: (value: string) => void;
  selectedEquipment: Equipment[];
  onToggleEquipment: (item: Equipment) => void;
}

export default function RoomFilterPanel({
  attendeesInput,
  onAttendeesChange,
  selectedEquipment,
  onToggleEquipment,
}: RoomFilterPanelProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
      <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">
        Filter Rooms
      </h2>
      <label className="block mb-5">
        <span className="text-xs font-medium text-slate-600 mb-1.5 block">Attendees</span>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          value={attendeesInput}
          onChange={(e) => onAttendeesChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
        />
      </label>
      <div>
        <span className="text-xs font-medium text-slate-600 mb-2 block">Required equipment</span>
        <div className="flex flex-wrap gap-2">
          {EQUIPMENT_ITEMS.map((item) => {
            const isSelected = selectedEquipment.includes(item);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggleEquipment(item)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                {isSelected && <Check className="w-3 h-3" />}
                {EQUIPMENT_LABELS[item]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
