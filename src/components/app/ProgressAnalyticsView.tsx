"use client";

import React, { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Camera, NotebookPen, Plus, Scale, Trash2, Trophy } from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";
import { getTodayDateStr } from "@/lib/utils";

const RANGES = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
  { id: "6m", label: "6M" },
  { id: "1y", label: "1Y" },
  { id: "all", label: "All" },
];

export function ProgressAnalyticsView({ isDemo = false }: { isDemo?: boolean }) {
  const { notify } = useFitQuest();
  const [range, setRange] = useState("30d");
  const [measurements, setMeasurements] = useState<{ id: string; date: string; weightKg?: number | null; waistCm?: number | null; chestCm?: number | null }[]>([]);
  const [muscleDist, setMuscleDist] = useState<{ muscle: string; sets: number }[]>([]);
  const [photos, setPhotos] = useState<{ id: string; date: string; imageUrl: string; angle: string }[]>([]);
  const [notes, setNotes] = useState<{ id: string; date: string; title: string; content: string; mood: string }[]>([]);
  const [prs, setPrs] = useState<{ id: string; weight: number; reps: number; exercise: { name: string } }[]>([]);

  // Forms
  const [weightKg, setWeightKg] = useState("75.0");
  const [waistCm, setWaistCm] = useState("");
  const [chestCm, setChestCm] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");

  useEffect(() => {
    if (isDemo) {
      setMeasurements([
        { id: "dm1", date: "2026-12-01", weightKg: 76.2, waistCm: 82 },
        { id: "dm2", date: "2026-12-08", weightKg: 75.8, waistCm: 81.5 },
        { id: "dm3", date: "2026-12-15", weightKg: 75.4, waistCm: 81 },
      ]);
      setMuscleDist([
        { muscle: "chest", sets: 14 },
        { muscle: "back", sets: 16 },
        { muscle: "quadriceps", sets: 15 },
        { muscle: "shoulders", sets: 10 },
        { muscle: "core", sets: 9 },
      ]);
      setPrs([
        { id: "dpr1", weight: 80, reps: 8, exercise: { name: "Barbell Bench Press" } },
        { id: "dpr2", weight: 105, reps: 6, exercise: { name: "Barbell Back Squat" } },
      ]);
      setNotes([
        {
          id: "dn1",
          date: getTodayDateStr(),
          title: "Strong upper body session",
          content: "Felt energetic after 8h sleep and hit a clean bench press PR.",
          mood: "energized",
        },
      ]);
      return;
    }

    fetch(`/api/progress?range=${range}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.measurements)) setMeasurements(d.measurements);
        if (Array.isArray(d.muscleDistribution)) setMuscleDist(d.muscleDistribution);
        if (Array.isArray(d.photos)) setPhotos(d.photos);
        if (Array.isArray(d.notes)) setNotes(d.notes);
        if (Array.isArray(d.prs)) setPrs(d.prs);
      })
      .catch(() => {});
  }, [isDemo, range]);

  const logMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      setMeasurements((prev) => [
        ...prev,
        {
          id: `dm-${Date.now()}`,
          date: getTodayDateStr(),
          weightKg: weightKg ? Number(weightKg) : null,
          waistCm: waistCm ? Number(waistCm) : null,
          chestCm: chestCm ? Number(chestCm) : null,
        },
      ]);
      notify("Measurement logged", "lime");
      return;
    }
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "measurement",
        weightKg: weightKg ? Number(weightKg) : undefined,
        waistCm: waistCm ? Number(waistCm) : undefined,
        chestCm: chestCm ? Number(chestCm) : undefined,
      }),
    });
    const data = await res.json();
    if (data.measurement) {
      setMeasurements((prev) => [...prev, data.measurement]);
      notify("Measurement saved", "lime");
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      if (isDemo) {
        setPhotos((prev) => [
          { id: `dp-${Date.now()}`, date: getTodayDateStr(), imageUrl: dataUrl, angle: "front" },
          ...prev,
        ]);
        return;
      }
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "photo", imageUrl: dataUrl, angle: "front" }),
      });
      const data = await res.json();
      if (data.photo) setPhotos((prev) => [data.photo, ...prev]);
    };
    reader.readAsDataURL(file);
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    if (isDemo) {
      setNotes((prev) => [
        { id: `dn-${Date.now()}`, date: getTodayDateStr(), title: noteTitle || "Reflection", content: noteContent, mood: "focused" },
        ...prev,
      ]);
      setNoteTitle("");
      setNoteContent("");
      return;
    }
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "note", title: noteTitle || "Reflection", content: noteContent }),
    });
    const data = await res.json();
    if (data.note) {
      setNotes((prev) => [data.note, ...prev]);
      setNoteTitle("");
      setNoteContent("");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Progress Analytics &amp; Body Journal</h2>
          <p className="text-xs text-[var(--muted)]">
            Private weight trends, muscle distribution, personal records, photos, and reflections.
          </p>
        </div>
        <div className="flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 text-xs font-semibold">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`rounded-lg px-2.5 py-1 ${
                range === r.id ? "bg-[#B6F536] text-[#0B0F14]" : "text-[var(--muted)]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="fq-card p-5 space-y-3">
          <h3 className="text-sm font-bold">Weight Trend (kg)</h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={measurements}>
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={["auto", "auto"]} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#151B23",
                    borderColor: "#263140",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="weightKg" stroke="#B6F536" fill="#B6F536" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="fq-card p-5 space-y-3">
          <h3 className="text-sm font-bold">Muscle Group Set Distribution</h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={muscleDist}>
                <XAxis dataKey="muscle" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#151B23",
                    borderColor: "#263140",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="sets" fill="#36D9F5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Body Journal + PRs + Private Photos */}
      <div className="grid gap-5 lg:grid-cols-3">
        <form onSubmit={logMeasurement} className="fq-card p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#B6F536]" /> Log Body Measurements
          </h3>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <label className="text-[10px] text-[var(--muted)]">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2"
              />
            </div>
            <div>
              <label className="text-[10px] text-[var(--muted)]">Waist (cm)</label>
              <input
                type="number"
                step="0.5"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2"
              />
            </div>
            <div>
              <label className="text-[10px] text-[var(--muted)]">Chest (cm)</label>
              <input
                type="number"
                step="0.5"
                value={chestCm}
                onChange={(e) => setChestCm(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2"
              />
            </div>
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1 rounded-xl bg-[#B6F536] py-2 text-xs font-bold text-[#0B0F14]"
          >
            <Plus className="h-3.5 w-3.5" /> Save Entry
          </button>
        </form>

        <div className="fq-card p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#A779FF]" /> Personal Records
          </h3>
          {prs.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">Complete sets in Live Mode to set PRs!</p>
          ) : (
            <div className="space-y-2">
              {prs.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-xs"
                >
                  <span className="font-semibold">{p.exercise.name}</span>
                  <span className="font-bold text-[#B6F536]">
                    {p.weight} kg × {p.reps}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="fq-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Camera className="h-4 w-4 text-[#36D9F5]" /> Private Progress Photos
            </h3>
            <label className="cursor-pointer rounded-lg bg-[#36D9F5]/15 px-2.5 py-1 text-xs font-bold text-[#36D9F5]">
              Upload
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
          {photos.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">Stored privately on your account only.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {photos.slice(0, 4).map((ph) => (
                <div key={ph.id} className="relative overflow-hidden rounded-xl border border-[var(--border)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ph.imageUrl} alt={ph.date} className="h-24 w-full object-cover" />
                  <div className="bg-black/70 px-2 py-0.5 text-[10px] text-white">{ph.date}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Personal Notes Journal */}
      <div className="fq-card p-5 space-y-4">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <NotebookPen className="h-4 w-4 text-[#B6F536]" /> Personal Notes Journal
        </h3>
        <form onSubmit={addNote} className="grid gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder="Note title..."
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs sm:col-span-3"
          />
          <input
            type="text"
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="Workout reflection, mood, or energy notes..."
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs sm:col-span-7"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#B6F536] py-2 text-xs font-bold text-[#0B0F14] sm:col-span-2"
          >
            Save Note
          </button>
        </form>
        <div className="grid gap-2 sm:grid-cols-2">
          {notes.map((n) => (
            <div key={n.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3 text-xs flex justify-between gap-2">
              <div>
                <div className="font-bold">{n.title} <span className="font-normal text-[var(--muted)]">• {n.date}</span></div>
                <p className="mt-1 text-[var(--muted)]">{n.content}</p>
              </div>
              {!isDemo && (
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/progress?noteId=${n.id}`, { method: "DELETE" });
                    setNotes((prev) => prev.filter((x) => x.id !== n.id));
                  }}
                  className="text-[var(--muted)] hover:text-red-400 self-start"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
