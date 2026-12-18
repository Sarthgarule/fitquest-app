"use client";

import React, { useState } from "react";
import { Calendar as CalendarIcon, CheckCircle2, Dumbbell } from "lucide-react";

interface PlanSummary {
  id: string;
  name: string;
  scheduledDays: string | string[];
}

export function CalendarView({ plans = [] }: { plans?: PlanSummary[] }) {
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const now = new Date();
  const [selectedDay, setSelectedDay] = useState(now.getDate());

  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getPlansForDayName = (dayName: string) =>
    plans.filter((p) => {
      const days: string[] = Array.isArray(p.scheduledDays)
        ? p.scheduledDays
        : (() => {
            try {
              return JSON.parse(p.scheduledDays || "[]");
            } catch {
              return [];
            }
          })();
      return days.includes(dayName);
    });

  const selectedDateObj = new Date(year, month, selectedDay);
  const selectedDayName = dayNames[selectedDateObj.getDay()];
  const selectedPlans = getPlansForDayName(selectedDayName);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Smart Fitness Calendar</h2>
          <p className="text-xs text-[var(--muted)]">
            {now.toLocaleString(undefined, { month: "long", year: "numeric" })} • Click any date for daily summary
          </p>
        </div>
        <div className="flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 text-xs font-semibold">
          {(["month", "week", "day"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`rounded-lg px-3 py-1.5 capitalize ${
                view === v ? "bg-[#B6F536] text-[#0B0F14]" : "text-[var(--muted)]"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="fq-card p-5 lg:col-span-8">
          <div className="mb-3 grid grid-cols-7 text-center text-xs font-bold text-[var(--muted)]">
            {dayNames.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {view === "month" && (
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dName = dayNames[new Date(year, month, dayNum).getDay()];
                const hasWorkout = getPlansForDayName(dName).length > 0;
                const isSelected = selectedDay === dayNum;
                const isToday = dayNum === now.getDate();

                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => setSelectedDay(dayNum)}
                    className={`flex h-16 flex-col items-start justify-between rounded-xl border p-2 text-xs transition ${
                      isSelected
                        ? "border-[#B6F536] bg-[#B6F536]/15"
                        : isToday
                        ? "border-[#36D9F5]"
                        : "border-[var(--border)] bg-[var(--bg)]/50 hover:border-[#36D9F5]/50"
                    }`}
                  >
                    <span className="font-bold">{dayNum}</span>
                    {hasWorkout ? (
                      <span className="rounded bg-[#B6F536]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#B6F536]">
                        Train
                      </span>
                    ) : (
                      <span className="text-[9px] text-[var(--muted)]">Rest</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {view === "week" && (
            <div className="grid grid-cols-7 gap-2">
              {dayNames.map((d) => {
                const scheduled = getPlansForDayName(d);
                return (
                  <div key={d} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3 space-y-2">
                    <div className="text-xs font-bold text-[#36D9F5]">{d}</div>
                    {scheduled.length > 0 ? (
                      scheduled.map((s) => (
                        <div key={s.id} className="rounded bg-[#B6F536]/15 p-1.5 text-[10px] font-semibold text-[#B6F536]">
                          {s.name}
                        </div>
                      ))
                    ) : (
                      <div className="text-[10px] text-[var(--muted)]">Rest &amp; Habits</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {view === "day" && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-5 space-y-3">
              <div className="text-sm font-bold">
                {selectedDateObj.toDateString()} ({selectedDayName})
              </div>
              {selectedPlans.length > 0 ? (
                selectedPlans.map((p) => (
                  <div key={p.id} className="flex items-center gap-2 text-xs text-[#B6F536]">
                    <Dumbbell className="h-4 w-4" /> Scheduled: {p.name}
                  </div>
                ))
              ) : (
                <div className="text-xs text-[var(--muted)]">Planned Rest &amp; Recovery Day</div>
              )}
            </div>
          )}
        </div>

        {/* Daily Summary Sidebar */}
        <div className="fq-card p-5 space-y-4 lg:col-span-4">
          <div className="flex items-center gap-2 text-sm font-bold">
            <CalendarIcon className="h-4 w-4 text-[#36D9F5]" />
            {selectedDateObj.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
          </div>
          {selectedPlans.length > 0 ? (
            <div className="space-y-2">
              {selectedPlans.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#B6F536]/40 bg-[#B6F536]/10 p-3 text-xs">
                  <div className="font-bold text-[#B6F536]">{p.name}</div>
                  <div className="mt-1 text-[var(--muted)]">Scheduled training day</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3 text-xs text-[var(--muted)]">
              Rest &amp; Active Recovery Day — focus on hydration, sleep, and daily habits.
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <CheckCircle2 className="h-4 w-4 text-[#36D9F5]" />
            Habits &amp; meal logs sync automatically to your calendar.
          </div>
        </div>
      </div>
    </div>
  );
}
