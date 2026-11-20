import { DAY_END_MINUTES } from "@/constants";
import { minutesToLabel } from "@/validation";

const TIME_OPTIONS: string[] = [];
for (let m = 0; m <= DAY_END_MINUTES; m += 15) {
  TIME_OPTIONS.push(minutesToLabel(m));
}

interface TimeSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export default function TimeSelect({ label, value, onChange }: TimeSelectProps) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-600 mb-1.5 block">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
      >
        {TIME_OPTIONS.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
