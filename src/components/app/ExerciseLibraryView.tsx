"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Eye, Heart, Plus, Search } from "lucide-react";
import { useFitQuest } from "@/components/providers/FitQuestProvider";
import { SEED_EXERCISES } from "@/lib/seed-data";

const Exercise3DViewer = dynamic(
  () => import("@/components/three/Exercise3DViewer").then((m) => m.Exercise3DViewer),
  { ssr: false }
);

const MUSCLE_FILTERS = [
  "all",
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
  "quadriceps",
  "hamstrings",
  "glutes",
  "calves",
  "core",
  "full_body",
  "cardio",
  "mobility",
];

export interface ExerciseItem {
  id: string;
  slug: string;
  name: string;
  muscleGroup: string;
  secondaryMuscles: string[];
  equipment: string;
  difficulty: string;
  instructions: string[];
  breathing: string;
  mistakes: string[];
  suggestedSets: number;
  suggestedReps: string;
  animationKey: string;
  isFavorite?: boolean;
}

export function ExerciseLibraryView({
  isDemo = false,
  onAddToWorkout,
}: {
  isDemo?: boolean;
  onAddToWorkout?: (ex: ExerciseItem) => void;
}) {
  const { reducedMotion, notify } = useFitQuest();
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [muscleFilter, setMuscleFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ExerciseItem | null>(null);

  useEffect(() => {
    if (isDemo) {
      const list = SEED_EXERCISES.map((e, i) => ({ ...e, id: `demo-ex-${i}`, isFavorite: i < 2 }));
      setExercises(list);
      setSelected(list[0]);
      return;
    }

    fetch("/api/exercises")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.exercises)) {
          setExercises(d.exercises);
          setSelected(d.exercises[0] ?? null);
        }
      })
      .catch(() => {});
  }, [isDemo]);

  const filtered = exercises.filter((ex) => {
    const matchMuscle = muscleFilter === "all" || ex.muscleGroup === muscleFilter;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      ex.name.toLowerCase().includes(q) ||
      ex.muscleGroup.toLowerCase().includes(q) ||
      ex.equipment.toLowerCase().includes(q);
    return matchMuscle && matchQ;
  });

  const toggleFavorite = async (ex: ExerciseItem) => {
    if (isDemo) {
      setExercises((prev) =>
        prev.map((item) => (item.id === ex.id ? { ...item, isFavorite: !item.isFavorite } : item))
      );
      if (selected?.id === ex.id) setSelected({ ...ex, isFavorite: !ex.isFavorite });
      notify(ex.isFavorite ? "Removed from favorites" : "Added to favorites", "lime");
      return;
    }
    const res = await fetch("/api/exercises", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exerciseId: ex.id }),
    });
    const data = await res.json();
    setExercises((prev) =>
      prev.map((item) => (item.id === ex.id ? { ...item, isFavorite: data.isFavorite } : item))
    );
    if (selected?.id === ex.id) setSelected({ ...ex, isFavorite: data.isFavorite });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Interactive 3D Body &amp; Exercise Library</h2>
          <p className="text-xs text-[var(--muted)]">
            Click muscles on the 3D model or filter below to inspect form, breathing, and mistakes.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises or equipment..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#B6F536]"
          />
        </div>
      </div>

      {/* Muscle Group Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {MUSCLE_FILTERS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMuscleFilter(m)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
              muscleFilter === m
                ? "bg-[#B6F536] text-[#0B0F14]"
                : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            {m.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Exercise List */}
        <div className="space-y-2 lg:col-span-5 max-h-[640px] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="fq-card p-6 text-center text-xs text-[var(--muted)]">
              No exercises match your filter.
            </div>
          ) : (
            filtered.map((ex) => (
              <div
                key={ex.id}
                onClick={() => setSelected(ex)}
                className={`fq-card flex cursor-pointer items-center justify-between p-4 transition ${
                  selected?.id === ex.id
                    ? "border-[#B6F536] bg-[#B6F536]/10"
                    : "hover:border-[#36D9F5]/50"
                }`}
              >
                <div>
                  <div className="font-bold text-sm">{ex.name}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded bg-[#FF5722]/15 px-1.5 py-0.5 font-semibold text-[#FF7A50] capitalize">
                      {ex.muscleGroup.replace("_", " ")}
                    </span>
                    <span className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[var(--muted)] capitalize">
                      {ex.difficulty}
                    </span>
                    <span className="text-[var(--muted)]">{ex.equipment}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(ex);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-semibold text-[#36D9F5] hover:border-[#36D9F5]"
                  >
                    <Eye className="h-3 w-3" /> 3D
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(ex);
                    }}
                    aria-label="Toggle favorite"
                    className="rounded-lg p-1.5 hover:bg-[var(--bg)]"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        ex.isFavorite ? "fill-[#B6F536] text-[#B6F536]" : "text-[var(--muted)]"
                      }`}
                    />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 3D Anatomy & Exercise Details */}
        <div className="space-y-4 lg:col-span-7">
          {selected && (
            <>
              <Exercise3DViewer
                slug={selected.slug}
                targetMuscle={selected.muscleGroup}
                secondaryMuscles={selected.secondaryMuscles}
                animationKey={selected.animationKey}
                exerciseName={selected.name}
                equipmentName={selected.equipment}
                onSelectMuscle={(m) => setMuscleFilter(m)}
                reducedMotion={reducedMotion}
              />

              <div className="fq-card p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">{selected.name}</h3>
                    <div className="mt-1 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-md bg-[#B6F536]/15 px-2 py-0.5 font-semibold text-[#B6F536] capitalize">
                        Target: {selected.muscleGroup.replace("_", " ")}
                      </span>
                      {selected.secondaryMuscles.map((sm) => (
                        <span
                          key={sm}
                          className="rounded-md bg-[#36D9F5]/15 px-2 py-0.5 text-[#36D9F5] capitalize"
                        >
                          {sm}
                        </span>
                      ))}
                      <span className="rounded-md border border-[var(--border)] px-2 py-0.5 text-[var(--muted)]">
                        {selected.suggestedSets} sets × {selected.suggestedReps}
                      </span>
                    </div>
                  </div>
                  {onAddToWorkout && (
                    <button
                      type="button"
                      onClick={() => onAddToWorkout(selected)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#B6F536] px-3.5 py-2 text-xs font-bold text-[#0B0F14]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add to Workout
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div>
                    <h4 className="font-bold text-[#36D9F5] mb-1.5">Step-by-Step Instructions</h4>
                    <ol className="list-decimal pl-4 space-y-1 text-[var(--muted)]">
                      {selected.instructions.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-bold text-[#B6F536] mb-1">Breathing Guidance</h4>
                      <p className="text-[var(--muted)]">{selected.breathing}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-[#A779FF] mb-1">Common Mistakes</h4>
                      <ul className="list-disc pl-4 space-y-1 text-[var(--muted)]">
                        {selected.mistakes.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
