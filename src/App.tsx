import { useEffect, useState } from "react";
import {
  Building2,
  Users,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  Clock,
  CalendarClock,
  SearchX,
} from "lucide-react";
import { rooms } from "@/data";
import { checkAvailability, labelToMinutes, minutesToLabel } from "@/validation";
import { DAY_END_MINUTES, MAX_DURATION_MINUTES } from "@/constants";
import { filterRooms, parseAttendees, toggleEquipment } from "@/roomFilters";
import RoomFilterPanel from "@/components/RoomFilterPanel";
import TimeSelect from "@/components/TimeSelect";
import ExplanationPanel from "@/components/ExplanationPanel";
import type { Decision, Equipment, ExplanationRequest } from "@/types";

function useCurrentMinutes() {
  const [now, setNow] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });
  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setNow(d.getHours() * 60 + d.getMinutes());
    }, 60000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function App() {
  const currentMinutes = useCurrentMinutes();
  const [attendeesInput, setAttendeesInput] = useState("1");
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment[]>([]);
  const [roomId, setRoomId] = useState(rooms[0].id);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [decision, setDecision] = useState<Decision | null>(null);
  const [explanationRequest, setExplanationRequest] = useState<ExplanationRequest | null>(null);

  const attendees = parseAttendees(attendeesInput);
  const filteredRooms = filterRooms(rooms, { attendees, equipment: selectedEquipment });
  const selectedRoom = filteredRooms.find((r) => r.id === roomId) ?? filteredRooms[0] ?? null;
  const sortedBookings = selectedRoom
    ? [...selectedRoom.bookings].sort((a, b) => a.start - b.start)
    : [];

  const handleAttendeesChange = (value: string) => {
    setAttendeesInput(value);
    setDecision(null);
    setExplanationRequest(null);
  };

  const handleToggleEquipment = (item: Equipment) => {
    setSelectedEquipment((current) => toggleEquipment(current, item));
    setDecision(null);
    setExplanationRequest(null);
  };

  const handleCheck = () => {
    if (!selectedRoom) return;
    const start = labelToMinutes(startTime);
    const end = labelToMinutes(endTime);
    const result = checkAvailability(start, end, currentMinutes, selectedRoom, selectedRoom.bookings);
    setDecision(result);
    setExplanationRequest({
      roomLabel: selectedRoom.name,
      selectedStartTime: startTime,
      selectedEndTime: endTime,
      isAvailable: result.status === "available",
      reasonCode: result.reasonCode,
    });
  };

  const handleReset = () => {
    setDecision(null);
    setExplanationRequest(null);
    setStartTime("09:00");
    setEndTime("10:00");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
            <CalendarClock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-800 leading-tight">
              Smart Campus Room Availability
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Check if a room is free — no booking is saved
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2 text-sm text-slate-600 bg-slate-100 rounded-lg px-3 py-1.5">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="font-medium tabular-nums">{minutesToLabel(currentMinutes)}</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Form */}
          <section className="lg:col-span-2 space-y-6">
            <RoomFilterPanel
              attendeesInput={attendeesInput}
              onAttendeesChange={handleAttendeesChange}
              selectedEquipment={selectedEquipment}
              onToggleEquipment={handleToggleEquipment}
            />

            {/* Room selector */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  Select a Room
                </h2>
                <span className="text-xs text-slate-400 tabular-nums">
                  {filteredRooms.length} of {rooms.length} rooms
                </span>
              </div>
              {filteredRooms.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-slate-200 p-6 text-center">
                  <SearchX className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-600">No rooms match these filters</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Try a smaller group or remove an equipment requirement.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredRooms.map((room) => {
                    const isSelected = room.id === selectedRoom?.id;
                    return (
                      <button
                        key={room.id}
                        onClick={() => {
                          setRoomId(room.id);
                          setDecision(null);
                          setExplanationRequest(null);
                        }}
                        className={`w-full text-left rounded-xl border-2 px-4 py-3 transition-all ${
                          isSelected
                            ? "border-blue-500 bg-blue-50 shadow-sm"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 text-sm truncate">
                              {room.name}
                            </p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {room.building}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {room.capacity}
                              </span>
                            </div>
                          </div>
                          {room.blocked ? (
                            <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 rounded-full px-2 py-1 shrink-0">
                              <Lock className="w-3 h-3" /> Blocked
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 rounded-full px-2 py-1 shrink-0">
                              <Unlock className="w-3 h-3" /> Open
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Time selector */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">
                Choose Time Interval
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <TimeSelect
                  label="Start"
                  value={startTime}
                  onChange={(value) => {
                    setStartTime(value);
                    setDecision(null);
                    setExplanationRequest(null);
                  }}
                />
                <TimeSelect
                  label="End"
                  value={endTime}
                  onChange={(value) => {
                    setEndTime(value);
                    setDecision(null);
                    setExplanationRequest(null);
                  }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-3">
                Times are in 24-hour format. Max duration: {MAX_DURATION_MINUTES} min. Touching intervals are allowed.
              </p>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={handleCheck}
                  disabled={!selectedRoom}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl px-4 py-3 transition-colors shadow-sm"
                >
                  Check Availability
                </button>
                <button
                  onClick={handleReset}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl px-4 py-3 transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          </section>

          {/* Right: Result + schedule */}
          <section className="lg:col-span-3 space-y-6">
            {/* Decision panel */}
            {decision ? (
              <div
                className={`rounded-2xl border-2 p-5 transition-all ${
                  decision.status === "available"
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-red-200 bg-red-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  {decision.status === "available" ? (
                    <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-7 h-7 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <h3
                      className={`text-lg font-bold ${
                        decision.status === "available" ? "text-emerald-800" : "text-red-800"
                      }`}
                    >
                      {decision.status === "available" ? "Available" : "Unavailable"}
                    </h3>
                    <p
                      className={`text-sm mt-1 ${
                        decision.status === "available" ? "text-emerald-700" : "text-red-700"
                      }`}
                    >
                      {decision.status === "available"
                        ? decision.message
                        : decision.reason}
                    </p>
                    {decision.status === "unavailable" && (
                      <p className="text-xs text-red-600 mt-1.5">{decision.detail}</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-8 text-center">
                <CalendarClock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-400">
                  Select a room and time interval, then click "Check Availability" to see the result.
                </p>
              </div>
            )}

            {/* Explanation from mock LLM adapter */}
            <ExplanationPanel request={explanationRequest} />

            {/* Room schedule */}
            {selectedRoom && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                    {selectedRoom.name} — Today's Schedule
                  </h2>
                  <span
                    className={`text-xs font-medium rounded-full px-2.5 py-1 ${
                      selectedRoom.blocked
                        ? "text-red-600 bg-red-50"
                        : "text-emerald-600 bg-emerald-50"
                    }`}
                  >
                    {selectedRoom.blocked ? "Blocked" : "Open"}
                  </span>
                </div>

                {sortedBookings.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">
                    No bookings scheduled for this room today.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sortedBookings.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center gap-3 rounded-lg bg-slate-50 border border-slate-100 px-4 py-3"
                      >
                        <div className="w-1 h-8 rounded-full bg-blue-500 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-700 truncate">{b.title}</p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {minutesToLabel(b.start)} – {minutesToLabel(b.end)}
                          </p>
                        </div>
                        <span className="text-xs text-slate-400 tabular-nums shrink-0">
                          {b.end - b.start} min
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Timeline bar */}
                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span>00:00</span>
                    <span>12:00</span>
                    <span>24:00</span>
                  </div>
                  <div className="relative h-6 rounded-full bg-slate-100 overflow-hidden">
                    {sortedBookings.map((b) => (
                      <div
                        key={b.id}
                        className="absolute h-full bg-blue-400/70 border-r border-blue-300"
                        style={{
                          left: `${(b.start / DAY_END_MINUTES) * 100}%`,
                          width: `${((b.end - b.start) / DAY_END_MINUTES) * 100}%`,
                        }}
                        title={`${b.title}: ${minutesToLabel(b.start)}–${minutesToLabel(b.end)}`}
                      />
                    ))}
                    {/* Current time marker */}
                    <div
                      className="absolute h-full w-0.5 bg-red-500"
                      style={{ left: `${(currentMinutes / DAY_END_MINUTES) * 100}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-400/70" /> Booked
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-red-500" /> Now
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Criteria reference */}
            <div className="bg-slate-800 rounded-2xl p-5 text-slate-300">
              <h2 className="text-sm font-semibold text-white uppercase tracking-wide mb-3">
                Validation Rules
              </h2>
              <ul className="space-y-1.5 text-xs">
                <li className="flex gap-2"><span className="text-blue-400 font-mono">AC1</span> Valid interval: 0 ≤ start &lt; end ≤ {DAY_END_MINUTES}, start after current time</li>
                <li className="flex gap-2"><span className="text-blue-400 font-mono">AC2</span> Max booking duration: {MAX_DURATION_MINUTES} minutes</li>
                <li className="flex gap-2"><span className="text-blue-400 font-mono">AC3</span> Room must not be blocked</li>
                <li className="flex gap-2"><span className="text-blue-400 font-mono">AC4</span> No overlap with existing bookings (touching endpoints OK)</li>
                <li className="flex gap-2"><span className="text-blue-400 font-mono">AC5</span> Read-only check — no data is saved or changed</li>
              </ul>
            </div>
          </section>
        </div>
      </main>

      <footer className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-center text-xs text-slate-400">
        Fictional sample data for prototype demonstration only.
      </footer>
    </div>
  );
}
