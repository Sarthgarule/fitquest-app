import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getDayName(date = new Date()): string {
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()];
}

export function estimateActivityCalories(
  type: string,
  durationMinutes: number,
  intensity: string,
  weightKg = 72
): number {
  const baseMet: Record<string, number> = {
    gym: 5.0,
    walking: 3.5,
    running: 9.0,
    cycling: 7.5,
    swimming: 8.0,
    hiking: 6.0,
    yoga: 3.0,
    dancing: 5.5,
    sports: 7.0,
    custom: 4.5,
  };
  const intensityMul =
    intensity === "vigorous" ? 1.25 : intensity === "light" ? 0.75 : 1.0;
  const met = (baseMet[type] ?? 4.5) * intensityMul;
  return Math.max(10, Math.round((met * 3.5 * weightKg * durationMinutes) / 200));
}

export function computeDailyFitnessScore(params: {
  habitsCompleted: number;
  habitsTotal: number;
  hydrationMl: number;
  hydrationTargetMl: number;
  sleepHours: number | null;
  workoutDoneOrRestDay: boolean;
  mealsLogged: number;
}): number {
  const habitScore =
    params.habitsTotal > 0
      ? (params.habitsCompleted / params.habitsTotal) * 30
      : 15;
  const hydrationScore =
    Math.min(1, params.hydrationMl / Math.max(1, params.hydrationTargetMl)) * 20;
  const recoveryScore = params.sleepHours
    ? Math.min(1, params.sleepHours / 8) * 20
    : 10;
  const trainingScore = params.workoutDoneOrRestDay ? 20 : 5;
  const nutritionScore = Math.min(1, params.mealsLogged / 3) * 10;
  return Math.min(
    100,
    Math.round(
      habitScore + hydrationScore + recoveryScore + trainingScore + nutritionScore
    )
  );
}
