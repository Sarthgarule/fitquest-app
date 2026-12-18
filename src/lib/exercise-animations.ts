export type MovementPhase = "Lowering" | "Lifting" | "Holding";

export type EquipmentType =
  | "barbell-bench"
  | "incline-bench"
  | "dumbbell-bench"
  | "dumbbells"
  | "barbell"
  | "squat-rack"
  | "pullup-rig"
  | "cable-pulldown"
  | "cable-row"
  | "cable-triceps"
  | "leg-press-machine"
  | "kettlebell"
  | "mat"
  | "none";

export type MotionClipId =
  | "bench-press"
  | "incline-press"
  | "dumbbell-press"
  | "pushup"
  | "pullup"
  | "lat-pulldown"
  | "seated-row"
  | "deadlift"
  | "romanian-deadlift"
  | "biceps-curl"
  | "hammer-curl"
  | "triceps-pushdown"
  | "shoulder-press"
  | "lateral-raise"
  | "front-raise"
  | "squat"
  | "lunge"
  | "leg-press"
  | "calf-raise"
  | "plank"
  | "crunch"
  | "hanging-leg-raise"
  | "burpee"
  | "kettlebell-swing"
  | "mountain-climber"
  | "hip-thrust"
  | "wrist-curl"
  | "sprint"
  | "mobility";

export interface ExerciseAnimationProfile {
  clipId: MotionClipId;
  label: string;
  equipment: EquipmentType;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  /** Optional external rigged GLB/GLTF model & clip name when licensed assets are hosted */
  glbUrl?: string;
  glbClipName?: string;
  /** Cycle duration in seconds at 1x speed */
  cycleSeconds: number;
  /** Phase labels customized for the movement */
  phases: {
    concentric: MovementPhase;
    eccentric: MovementPhase;
    isometric: MovementPhase;
  };
}

export const EXERCISE_ANIMATION_MAP: Record<string, ExerciseAnimationProfile> = {
  "bench-press": {
    clipId: "bench-press",
    label: "Barbell Bench Press",
    equipment: "barbell-bench",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "shoulders"],
    cycleSeconds: 2.8,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "dumbbell-chest-press": {
    clipId: "dumbbell-press",
    label: "Dumbbell Chest Press",
    equipment: "dumbbell-bench",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "shoulders"],
    cycleSeconds: 2.7,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "incline-dumbbell-press": {
    clipId: "incline-press",
    label: "Incline Dumbbell Press",
    equipment: "incline-bench",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["shoulders", "triceps"],
    cycleSeconds: 2.8,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "push-up": {
    clipId: "pushup",
    label: "Push-Up",
    equipment: "mat",
    primaryMuscles: ["chest"],
    secondaryMuscles: ["triceps", "shoulders", "core"],
    cycleSeconds: 2.4,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "pull-up": {
    clipId: "pullup",
    label: "Pull-Up",
    equipment: "pullup-rig",
    primaryMuscles: ["back"],
    secondaryMuscles: ["biceps", "forearms", "core"],
    cycleSeconds: 2.8,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "lat-pulldown": {
    clipId: "lat-pulldown",
    label: "Lat Pulldown",
    equipment: "cable-pulldown",
    primaryMuscles: ["back"],
    secondaryMuscles: ["biceps", "forearms"],
    cycleSeconds: 2.7,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "seated-cable-row": {
    clipId: "seated-row",
    label: "Seated Cable Row",
    equipment: "cable-row",
    primaryMuscles: ["back"],
    secondaryMuscles: ["biceps", "forearms", "shoulders"],
    cycleSeconds: 2.6,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  deadlift: {
    clipId: "deadlift",
    label: "Conventional Deadlift",
    equipment: "barbell",
    primaryMuscles: ["hamstrings"],
    secondaryMuscles: ["glutes", "back", "forearms", "core"],
    cycleSeconds: 3.1,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "romanian-deadlift": {
    clipId: "romanian-deadlift",
    label: "Romanian Deadlift",
    equipment: "barbell",
    primaryMuscles: ["hamstrings"],
    secondaryMuscles: ["glutes", "back", "core"],
    cycleSeconds: 3.0,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "biceps-curl": {
    clipId: "biceps-curl",
    label: "Dumbbell Biceps Curl",
    equipment: "dumbbells",
    primaryMuscles: ["biceps"],
    secondaryMuscles: ["forearms"],
    cycleSeconds: 2.4,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "hammer-curl": {
    clipId: "hammer-curl",
    label: "Dumbbell Hammer Curl",
    equipment: "dumbbells",
    primaryMuscles: ["biceps"],
    secondaryMuscles: ["forearms"],
    cycleSeconds: 2.4,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "triceps-pushdown": {
    clipId: "triceps-pushdown",
    label: "Cable Triceps Pushdown",
    equipment: "cable-triceps",
    primaryMuscles: ["triceps"],
    secondaryMuscles: ["forearms"],
    cycleSeconds: 2.3,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "shoulder-press": {
    clipId: "shoulder-press",
    label: "Overhead Shoulder Press",
    equipment: "dumbbells",
    primaryMuscles: ["shoulders"],
    secondaryMuscles: ["triceps", "core"],
    cycleSeconds: 2.6,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "lateral-raise": {
    clipId: "lateral-raise",
    label: "Dumbbell Lateral Raise",
    equipment: "dumbbells",
    primaryMuscles: ["shoulders"],
    secondaryMuscles: ["forearms"],
    cycleSeconds: 2.5,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "front-raise": {
    clipId: "front-raise",
    label: "Dumbbell Front Raise",
    equipment: "dumbbells",
    primaryMuscles: ["shoulders"],
    secondaryMuscles: ["chest", "forearms"],
    cycleSeconds: 2.5,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "barbell-squat": {
    clipId: "squat",
    label: "Barbell Back Squat",
    equipment: "squat-rack",
    primaryMuscles: ["quadriceps"],
    secondaryMuscles: ["glutes", "hamstrings", "core"],
    cycleSeconds: 2.9,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "walking-lunges": {
    clipId: "lunge",
    label: "Dumbbell Lunges",
    equipment: "dumbbells",
    primaryMuscles: ["quadriceps"],
    secondaryMuscles: ["glutes", "hamstrings", "calves"],
    cycleSeconds: 2.7,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "leg-press": {
    clipId: "leg-press",
    label: "45-Degree Leg Press",
    equipment: "leg-press-machine",
    primaryMuscles: ["quadriceps"],
    secondaryMuscles: ["glutes", "hamstrings", "calves"],
    cycleSeconds: 2.8,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "hip-thrust": {
    clipId: "hip-thrust",
    label: "Barbell Hip Thrust",
    equipment: "barbell-bench",
    primaryMuscles: ["glutes"],
    secondaryMuscles: ["hamstrings", "core"],
    cycleSeconds: 2.6,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "standing-calf-raise": {
    clipId: "calf-raise",
    label: "Standing Calf Raise",
    equipment: "dumbbells",
    primaryMuscles: ["calves"],
    secondaryMuscles: ["core"],
    cycleSeconds: 2.2,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "wrist-roller-curl": {
    clipId: "wrist-curl",
    label: "Dumbbell Wrist Curl",
    equipment: "dumbbells",
    primaryMuscles: ["forearms"],
    secondaryMuscles: ["biceps"],
    cycleSeconds: 2.0,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  plank: {
    clipId: "plank",
    label: "Forearm Plank",
    equipment: "mat",
    primaryMuscles: ["core"],
    secondaryMuscles: ["shoulders", "glutes"],
    cycleSeconds: 3.4,
    phases: { concentric: "Holding", eccentric: "Holding", isometric: "Holding" },
  },
  crunches: {
    clipId: "crunch",
    label: "Abdominal Crunch",
    equipment: "mat",
    primaryMuscles: ["core"],
    secondaryMuscles: ["chest"],
    cycleSeconds: 2.3,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "hanging-leg-raise": {
    clipId: "hanging-leg-raise",
    label: "Hanging Leg Raise",
    equipment: "pullup-rig",
    primaryMuscles: ["core"],
    secondaryMuscles: ["forearms", "quadriceps"],
    cycleSeconds: 2.7,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "burpee-conditioning": {
    clipId: "burpee",
    label: "Athletic Burpee",
    equipment: "mat",
    primaryMuscles: ["full_body"],
    secondaryMuscles: ["chest", "quadriceps", "shoulders", "core"],
    cycleSeconds: 3.2,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "kettlebell-swing": {
    clipId: "kettlebell-swing",
    label: "Kettlebell Swing",
    equipment: "kettlebell",
    primaryMuscles: ["glutes"],
    secondaryMuscles: ["hamstrings", "back", "shoulders", "core"],
    cycleSeconds: 2.2,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "mountain-climbers": {
    clipId: "mountain-climber",
    label: "Mountain Climbers",
    equipment: "mat",
    primaryMuscles: ["core"],
    secondaryMuscles: ["shoulders", "quadriceps"],
    cycleSeconds: 1.8,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "zone2-cycling-sprint": {
    clipId: "sprint",
    label: "Interval Conditioning Sprint",
    equipment: "none",
    primaryMuscles: ["cardio"],
    secondaryMuscles: ["quadriceps", "hamstrings", "calves"],
    cycleSeconds: 1.8,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
  "worlds-greatest-stretch": {
    clipId: "mobility",
    label: "World's Greatest Mobility Flow",
    equipment: "mat",
    primaryMuscles: ["mobility"],
    secondaryMuscles: ["glutes", "hamstrings", "shoulders", "core"],
    cycleSeconds: 3.4,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  },
};

export function resolveExerciseAnimation(params: {
  slug?: string;
  name?: string;
  animationKey?: string;
  muscleGroup?: string;
  secondaryMuscles?: string[];
  equipment?: string;
}): ExerciseAnimationProfile {
  const slugKey = params.slug?.toLowerCase().trim() ?? "";
  if (slugKey && EXERCISE_ANIMATION_MAP[slugKey]) {
    return EXERCISE_ANIMATION_MAP[slugKey];
  }

  const nameLower = params.name?.toLowerCase() ?? "";
  const matchRules: Array<[RegExp, string]> = [
    [/incline/, "incline-dumbbell-press"],
    [/dumbbell.*press|db.*press/, "dumbbell-chest-press"],
    [/bench.*press/, "bench-press"],
    [/push.?up/, "push-up"],
    [/pull.?up|chin.?up/, "pull-up"],
    [/lat.*pulldown|pulldown/, "lat-pulldown"],
    [/seated.*row|cable.*row|row/, "seated-cable-row"],
    [/romanian|rdl/, "romanian-deadlift"],
    [/deadlift/, "deadlift"],
    [/hammer.*curl/, "hammer-curl"],
    [/biceps.*curl|curl/, "biceps-curl"],
    [/triceps|pushdown/, "triceps-pushdown"],
    [/lateral.*raise/, "lateral-raise"],
    [/front.*raise/, "front-raise"],
    [/shoulder.*press|overhead.*press/, "shoulder-press"],
    [/leg.*press/, "leg-press"],
    [/lunge/, "walking-lunges"],
    [/calf/, "standing-calf-raise"],
    [/squat/, "barbell-squat"],
    [/hip.*thrust/, "hip-thrust"],
    [/hanging.*leg/, "hanging-leg-raise"],
    [/crunch|sit.?up/, "crunches"],
    [/plank/, "plank"],
    [/kettlebell/, "kettlebell-swing"],
    [/mountain.*climber/, "mountain-climbers"],
    [/burpee/, "burpee-conditioning"],
    [/sprint|cycling|run|cardio/, "zone2-cycling-sprint"],
    [/stretch|mobility/, "worlds-greatest-stretch"],
  ];

  for (const [regex, key] of matchRules) {
    if (regex.test(nameLower) && EXERCISE_ANIMATION_MAP[key]) {
      return EXERCISE_ANIMATION_MAP[key];
    }
  }

  const keyFallback: Record<string, string> = {
    press: "bench-press",
    squat: "barbell-squat",
    pull: "pull-up",
    hinge: "deadlift",
    overhead: "shoulder-press",
    curl: "biceps-curl",
    plank: "plank",
  };
  if (params.animationKey && keyFallback[params.animationKey]) {
    return EXERCISE_ANIMATION_MAP[keyFallback[params.animationKey]];
  }

  return {
    clipId: "squat",
    label: params.name ?? "Athletic Movement",
    equipment: "none",
    primaryMuscles: params.muscleGroup ? [params.muscleGroup] : ["full_body"],
    secondaryMuscles: params.secondaryMuscles ?? [],
    cycleSeconds: 2.6,
    phases: { concentric: "Lifting", eccentric: "Lowering", isometric: "Holding" },
  };
}
