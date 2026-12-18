"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
} from "lucide-react";
import {
  type EquipmentType,
  type ExerciseAnimationProfile,
  type MotionClipId,
  type MovementPhase,
  resolveExerciseAnimation,
} from "@/lib/exercise-animations";

export type CameraPreset = "front" | "side" | "rear";

export interface Exercise3DViewerProps {
  slug?: string;
  targetMuscle?: string;
  secondaryMuscles?: string[];
  animationKey?: string;
  exerciseName?: string;
  equipmentName?: string;
  onSelectMuscle?: (muscle: string) => void;
  reducedMotion?: boolean;
  compact?: boolean;
}

function hasWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  useEffect(() => {
    if (preset === "front") camera.position.set(0.65, 1.1, 3.25);
    if (preset === "side") camera.position.set(3.25, 1.0, 0.45);
    if (preset === "rear") camera.position.set(-0.65, 1.1, -3.25);
    camera.lookAt(0, 0.72, 0);
  }, [preset, camera]);
  return null;
}

/* ---------------- Realistic 3D Gym Equipment ---------------- */

function BarbellMesh({
  position = [0, 0, 0],
  barLength = 1.88,
}: {
  position?: [number, number, number];
  barLength?: number;
}) {
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, barLength, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.16} />
      </mesh>
      {[
        -barLength / 2 + 0.14,
        -barLength / 2 + 0.21,
        barLength / 2 - 0.14,
        barLength / 2 - 0.21,
      ].map((x, idx) => (
        <mesh key={idx} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry
            args={[idx % 2 === 0 ? 0.21 : 0.17, idx % 2 === 0 ? 0.21 : 0.17, 0.042, 24]}
          />
          <meshStandardMaterial color="#181f2a" metalness={0.45} roughness={0.48} />
        </mesh>
      ))}
      {[-barLength / 2 + 0.115, barLength / 2 - 0.115].map((x, idx) => (
        <mesh key={`trim-${idx}`} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.215, 0.215, 0.008, 24]} />
          <meshStandardMaterial color="#B6F536" emissive="#B6F536" emissiveIntensity={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function DumbbellMesh({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.016, 0.016, 0.22, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.09, 0]} castShadow>
        <cylinderGeometry args={[0.062, 0.062, 0.055, 6]} />
        <meshStandardMaterial color="#181f2a" metalness={0.45} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.09, 0]} castShadow>
        <cylinderGeometry args={[0.062, 0.062, 0.055, 6]} />
        <meshStandardMaterial color="#181f2a" metalness={0.45} roughness={0.45} />
      </mesh>
    </group>
  );
}

function KettlebellMesh({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <sphereGeometry args={[0.11, 20, 20]} />
        <meshStandardMaterial color="#1c2330" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.11, 0]} rotation={[0, 0, 0]} castShadow>
        <torusGeometry args={[0.072, 0.016, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}

function WeightBench({ inclineAngle = 0 }: { inclineAngle?: number }) {
  return (
    <group position={[0, 0, 0]}>
      {/* Base frame */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 0.05, 1.18]} />
        <meshStandardMaterial color="#1c2430" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.1, 0.48]} castShadow>
        <boxGeometry args={[0.42, 0.2, 0.05]} />
        <meshStandardMaterial color="#1c2430" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.1, -0.48]} castShadow>
        <boxGeometry args={[0.42, 0.2, 0.05]} />
        <meshStandardMaterial color="#1c2430" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Seat pad */}
      <mesh position={[0, 0.34, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.08, 0.36]} />
        <meshStandardMaterial color="#11161f" roughness={0.7} metalness={0.12} />
      </mesh>
      {/* Backrest pad */}
      <group position={[0, 0.34, 0.12]} rotation={[inclineAngle, 0, 0]}>
        <mesh position={[0, 0, -0.38]} castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.08, 0.76]} />
          <meshStandardMaterial color="#11161f" roughness={0.7} metalness={0.12} />
        </mesh>
      </group>
    </group>
  );
}

function PullUpRig() {
  return (
    <group>
      {[-0.68, 0.68].map((x, idx) => (
        <mesh key={idx} position={[x, 1.18, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.035, 2.38, 16]} />
          <meshStandardMaterial color="#1e2734" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 2.32, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.024, 0.024, 1.48, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

function SquatRack() {
  return (
    <group position={[0, 0, -0.25]}>
      {[-0.58, 0.58].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <boxGeometry args={[0.06, 2.1, 0.06]} />
            <meshStandardMaterial color="#1c2430" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.03, 0.12]} castShadow>
            <boxGeometry args={[0.08, 0.05, 0.7]} />
            <meshStandardMaterial color="#1c2430" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CableStation({ mode }: { mode: "pulldown" | "row" | "triceps" }) {
  return (
    <group position={[0, 0, -0.45]}>
      <mesh position={[0, 1.15, -0.22]} castShadow>
        <boxGeometry args={[0.42, 2.28, 0.28]} />
        <meshStandardMaterial color="#161d27" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Weight stack */}
      <mesh position={[0, 0.7, -0.22]}>
        <boxGeometry args={[0.26, 0.7, 0.18]} />
        <meshStandardMaterial color="#273244" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Overhead beam for pulldown / triceps */}
      {(mode === "pulldown" || mode === "triceps") && (
        <mesh position={[0, 2.24, 0.14]} castShadow>
          <boxGeometry args={[0.08, 0.07, 0.76]} />
          <meshStandardMaterial color="#1e2734" metalness={0.8} roughness={0.3} />
        </mesh>
      )}
      {/* Seat pad for pulldown / row */}
      {(mode === "pulldown" || mode === "row") && (
        <mesh position={[0, 0.44, 0.48]} castShadow>
          <boxGeometry args={[0.36, 0.07, 0.44]} />
          <meshStandardMaterial color="#11161f" roughness={0.75} />
        </mesh>
      )}
    </group>
  );
}

function LegPressFrame() {
  return (
    <group position={[0, 0, 0]}>
      {/* Angled backrest */}
      <mesh position={[0, 0.44, -0.34]} rotation={[-0.65, 0, 0]} castShadow>
        <boxGeometry args={[0.4, 0.08, 0.75]} />
        <meshStandardMaterial color="#11161f" roughness={0.7} />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.22, -0.02]} castShadow>
        <boxGeometry args={[0.38, 0.08, 0.34]} />
        <meshStandardMaterial color="#11161f" roughness={0.7} />
      </mesh>
      {/* Guide rails */}
      {[-0.24, 0.24].map((x, i) => (
        <mesh key={i} position={[x, 0.74, 0.55]} rotation={[0.78, 0, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 1.35, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function ExerciseMat() {
  return (
    <mesh position={[0, 0.015, 0]} receiveShadow>
      <boxGeometry args={[1.0, 0.025, 2.05]} />
      <meshStandardMaterial color="#141a24" roughness={0.92} />
    </mesh>
  );
}

/* ---------------- Sculpted Anatomical Athlete ---------------- */

function SculptedAnatomicalAthlete({
  profile,
  playing,
  loop,
  speed,
  restartToken,
  onSelectMuscle,
  onPhaseChange,
}: {
  profile: ExerciseAnimationProfile;
  playing: boolean;
  loop: boolean;
  speed: number;
  restartToken: number;
  onSelectMuscle?: (muscle: string) => void;
  onPhaseChange?: (phase: MovementPhase) => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const equipmentRef = useRef<THREE.Group>(null);

  const timeRef = useRef(0);
  const prevWaveRef = useRef(0);
  const lastPhaseRef = useRef<MovementPhase>("Holding");
  const primaryGlowRef = useRef(0.85);

  useEffect(() => {
    timeRef.current = 0;
    prevWaveRef.current = 0;
  }, [restartToken, profile.clipId]);

  const primarySet = useMemo(
    () => new Set(profile.primaryMuscles.map((m) => m.toLowerCase())),
    [profile.primaryMuscles]
  );
  const secondarySet = useMemo(
    () => new Set(profile.secondaryMuscles.map((m) => m.toLowerCase())),
    [profile.secondaryMuscles]
  );

  const isPrimary = (m: string) =>
    primarySet.has(m) || (primarySet.has("full_body") && m !== "calves");
  const isSecondary = (m: string) =>
    secondarySet.has(m) || (primarySet.has("mobility") && (m === "glutes" || m === "core"));

  // Smooth white/silver anatomical skin + dark compression shorts
  const skinMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e2e8f0",
        roughness: 0.34,
        metalness: 0.14,
      }),
    []
  );

  const shortsMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#141820",
        roughness: 0.65,
        metalness: 0.12,
      }),
    []
  );

  const muscleMaterials = useMemo(() => {
    const names = [
      "chest",
      "shoulders",
      "biceps",
      "triceps",
      "forearms",
      "core",
      "back",
      "glutes",
      "quadriceps",
      "hamstrings",
      "calves",
    ];
    const map: Record<string, THREE.MeshStandardMaterial> = {};
    for (const m of names) {
      const prim = isPrimary(m);
      const sec = !prim && isSecondary(m);
      // Glowing orange-red for primary active muscles, warm amber-orange for secondary
      map[m] = new THREE.MeshStandardMaterial({
        color: prim ? "#ff5722" : sec ? "#ff9f43" : "#d6dee8",
        emissive: prim ? "#ff3b1f" : sec ? "#ff8c24" : "#000000",
        emissiveIntensity: prim ? 0.95 : sec ? 0.32 : 0,
        roughness: prim ? 0.25 : 0.36,
        metalness: prim ? 0.18 : 0.14,
      });
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const resetTransforms = () => {
    if (pelvisRef.current) {
      pelvisRef.current.position.set(0, 0, 0);
      pelvisRef.current.rotation.set(0, 0, 0);
    }
    if (torsoRef.current) torsoRef.current.rotation.set(0, 0, 0);
    if (headRef.current) headRef.current.rotation.set(0, 0, 0);
    if (leftArmRef.current) leftArmRef.current.rotation.set(0, 0, 0.12);
    if (rightArmRef.current) rightArmRef.current.rotation.set(0, 0, -0.12);
    if (leftForearmRef.current) leftForearmRef.current.rotation.set(-0.1, 0, 0);
    if (rightForearmRef.current) rightForearmRef.current.rotation.set(-0.1, 0, 0);
    if (leftLegRef.current) leftLegRef.current.rotation.set(0, 0, 0);
    if (rightLegRef.current) rightLegRef.current.rotation.set(0, 0, 0);
    if (leftShinRef.current) leftShinRef.current.rotation.set(0, 0, 0);
    if (rightShinRef.current) rightShinRef.current.rotation.set(0, 0, 0);
  };

  useFrame((_, delta) => {
    if (playing) {
      const next = timeRef.current + delta * speed;
      if (!loop && next >= profile.cycleSeconds) {
        timeRef.current = profile.cycleSeconds;
      } else {
        timeRef.current = next % profile.cycleSeconds;
      }
    }

    const progress = (timeRef.current / profile.cycleSeconds) * Math.PI * 2;
    const s = (Math.sin(progress - Math.PI / 2) + 1) * 0.5; // 0 -> 1 -> 0 smooth rep curve
    const waveDelta = s - prevWaveRef.current;
    prevWaveRef.current = s;

    let phase: MovementPhase = profile.phases.isometric;
    if (Math.abs(waveDelta) > 0.002) {
      phase = waveDelta > 0 ? profile.phases.concentric : profile.phases.eccentric;
    }
    if (phase !== lastPhaseRef.current) {
      lastPhaseRef.current = phase;
      onPhaseChange?.(phase);
    }

    // Pulse primary muscle highlight intensity with contraction
    primaryGlowRef.current = 0.72 + s * 0.55;
    for (const m of Object.keys(muscleMaterials)) {
      if (isPrimary(m)) {
        muscleMaterials[m].emissiveIntensity = primaryGlowRef.current;
      }
    }

    resetTransforms();

    const clip: MotionClipId = profile.clipId;

    switch (clip) {
      case "bench-press":
      case "dumbbell-press": {
        if (pelvisRef.current) {
          pelvisRef.current.position.set(0, 0.42, 0.14);
          pelvisRef.current.rotation.set(-Math.PI / 2, 0, 0);
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = 1.4;
          rightLegRef.current.rotation.x = 1.4;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 1.5;
          rightShinRef.current.rotation.x = 1.5;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-1.55, 0, 0.52 - s * 0.32);
          rightArmRef.current.rotation.set(-1.55, 0, -0.52 + s * 0.32);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.set(-1.35 + s * 1.15, 0, 0);
          rightForearmRef.current.rotation.set(-1.35 + s * 1.15, 0, 0);
        }
        if (equipmentRef.current) {
          equipmentRef.current.position.set(0, 0.8 + s * 0.32, -0.32);
        }
        break;
      }

      case "incline-press": {
        if (pelvisRef.current) {
          pelvisRef.current.position.set(0, 0.4, 0.14);
          pelvisRef.current.rotation.set(-1.05, 0, 0);
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = 1.05;
          rightLegRef.current.rotation.x = 1.05;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 1.45;
          rightShinRef.current.rotation.x = 1.45;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-1.95, 0, 0.48 - s * 0.28);
          rightArmRef.current.rotation.set(-1.95, 0, -0.48 + s * 0.28);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.set(-1.3 + s * 1.1, 0, 0);
          rightForearmRef.current.rotation.set(-1.3 + s * 1.1, 0, 0);
        }
        break;
      }

      case "pushup": {
        if (pelvisRef.current) {
          pelvisRef.current.position.set(0, 0.24 + s * 0.18, 0.12);
          pelvisRef.current.rotation.set(Math.PI / 2 - (0.1 + s * 0.12), 0, 0);
        }
        if (headRef.current) headRef.current.rotation.x = -0.5;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-1.38, 0, 0.36 - s * 0.2);
          rightArmRef.current.rotation.set(-1.38, 0, -0.36 + s * 0.2);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -1.25 + s * 1.1;
          rightForearmRef.current.rotation.x = -1.25 + s * 1.1;
        }
        break;
      }

      case "pullup": {
        if (pelvisRef.current) pelvisRef.current.position.y = 0.72 + s * 0.42;
        if (torsoRef.current) torsoRef.current.rotation.x = 0.08 * s;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-2.95 + s * 0.85, 0, 0.36);
          rightArmRef.current.rotation.set(-2.95 + s * 0.85, 0, -0.36);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -0.15 - s * 1.4;
          rightForearmRef.current.rotation.x = -0.15 - s * 1.4;
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = 0.18;
          rightLegRef.current.rotation.x = 0.18;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 0.55;
          rightShinRef.current.rotation.x = 0.55;
        }
        break;
      }

      case "lat-pulldown": {
        if (pelvisRef.current) pelvisRef.current.position.set(0, 0.06, 0.03);
        if (torsoRef.current) torsoRef.current.rotation.x = -0.12 - s * 0.1;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -1.45;
          rightLegRef.current.rotation.x = -1.45;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 1.45;
          rightShinRef.current.rotation.x = 1.45;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-2.85 + s * 0.9, 0, 0.38);
          rightArmRef.current.rotation.set(-2.85 + s * 0.9, 0, -0.38);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -0.2 - s * 1.35;
          rightForearmRef.current.rotation.x = -0.2 - s * 1.35;
        }
        if (equipmentRef.current) {
          equipmentRef.current.position.set(0, 1.98 - s * 0.56, 0.06);
        }
        break;
      }

      case "seated-row": {
        if (pelvisRef.current) pelvisRef.current.position.set(0, 0.08, 0.04);
        if (torsoRef.current) torsoRef.current.rotation.x = 0.18 - s * 0.24;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -1.3;
          rightLegRef.current.rotation.x = -1.3;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 1.25;
          rightShinRef.current.rotation.x = 1.25;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-1.35 + s * 1.1, 0, 0.16);
          rightArmRef.current.rotation.set(-1.35 + s * 1.1, 0, -0.16);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -0.15 - s * 1.25;
          rightForearmRef.current.rotation.x = -0.15 - s * 1.25;
        }
        break;
      }

      case "squat": {
        if (pelvisRef.current) pelvisRef.current.position.y = -s * 0.34;
        if (torsoRef.current) torsoRef.current.rotation.x = s * 0.32;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -s * 1.12;
          rightLegRef.current.rotation.x = -s * 1.12;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = s * 1.22;
          rightShinRef.current.rotation.x = s * 1.22;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.55, 0, 0.55);
          rightArmRef.current.rotation.set(-0.55, 0, -0.55);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -1.7;
          rightForearmRef.current.rotation.x = -1.7;
        }
        if (equipmentRef.current) {
          equipmentRef.current.position.set(0, 1.38 - s * 0.34, -0.09);
        }
        break;
      }

      case "lunge": {
        if (pelvisRef.current) pelvisRef.current.position.y = -s * 0.28;
        if (torsoRef.current) torsoRef.current.rotation.x = s * 0.12;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -0.35 - s * 0.72;
          rightLegRef.current.rotation.x = 0.35 + s * 0.45;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 0.35 + s * 0.78;
          rightShinRef.current.rotation.x = 0.35 + s * 0.85;
        }
        break;
      }

      case "leg-press": {
        if (pelvisRef.current) {
          pelvisRef.current.position.set(0, 0.24, -0.02);
          pelvisRef.current.rotation.set(-0.85, 0, 0);
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -0.35 - (1 - s) * 0.95;
          rightLegRef.current.rotation.x = -0.35 - (1 - s) * 0.95;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = (1 - s) * 1.15;
          rightShinRef.current.rotation.x = (1 - s) * 1.15;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.2, 0, 0.28);
          rightArmRef.current.rotation.set(-0.2, 0, -0.28);
        }
        break;
      }

      case "calf-raise": {
        if (pelvisRef.current) pelvisRef.current.position.y = s * 0.09;
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = -s * 0.14;
          rightShinRef.current.rotation.x = -s * 0.14;
        }
        break;
      }

      case "deadlift":
      case "romanian-deadlift": {
        const hinge = 1 - s;
        const depth = clip === "deadlift" ? 0.98 : 0.88;
        if (pelvisRef.current) pelvisRef.current.position.y = -hinge * (clip === "deadlift" ? 0.22 : 0.1);
        if (torsoRef.current) torsoRef.current.rotation.x = hinge * depth;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -hinge * (clip === "deadlift" ? 0.65 : 0.25);
          rightLegRef.current.rotation.x = -hinge * (clip === "deadlift" ? 0.65 : 0.25);
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = hinge * (clip === "deadlift" ? 0.72 : 0.2);
          rightShinRef.current.rotation.x = hinge * (clip === "deadlift" ? 0.72 : 0.2);
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = -hinge * (depth - 0.12);
          rightArmRef.current.rotation.x = -hinge * (depth - 0.12);
        }
        if (equipmentRef.current) {
          equipmentRef.current.position.set(0, 0.72 - hinge * 0.48, 0.24 + hinge * 0.08);
        }
        break;
      }

      case "hip-thrust": {
        if (pelvisRef.current) {
          pelvisRef.current.position.set(0, 0.22 + s * 0.24, 0.18);
          pelvisRef.current.rotation.set(-Math.PI / 2 + (1 - s) * 0.42, 0, 0);
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = 1.15 - s * 0.35;
          rightLegRef.current.rotation.x = 1.15 - s * 0.35;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 1.45;
          rightShinRef.current.rotation.x = 1.45;
        }
        if (equipmentRef.current) {
          equipmentRef.current.position.set(0, 0.32 + s * 0.24, 0.22);
        }
        break;
      }

      case "biceps-curl":
      case "hammer-curl":
      case "wrist-curl": {
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.08, 0, 0.12);
          rightArmRef.current.rotation.set(-0.08, 0, -0.12);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          const curl = clip === "wrist-curl" ? -1.1 - s * 0.35 : -0.18 - s * 1.68;
          leftForearmRef.current.rotation.x = curl;
          rightForearmRef.current.rotation.x = curl;
        }
        break;
      }

      case "triceps-pushdown": {
        if (torsoRef.current) torsoRef.current.rotation.x = 0.12;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.15, 0, 0.14);
          rightArmRef.current.rotation.set(-0.15, 0, -0.14);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          // Starts flexed (-1.75) and extends downward (-0.15)
          leftForearmRef.current.rotation.x = -1.75 + s * 1.6;
          rightForearmRef.current.rotation.x = -1.75 + s * 1.6;
        }
        break;
      }

      case "shoulder-press": {
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.2, 0, 1.35 + s * 1.35);
          rightArmRef.current.rotation.set(-0.2, 0, -1.35 - s * 1.35);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -1.35 + s * 1.15;
          rightForearmRef.current.rotation.x = -1.35 + s * 1.15;
        }
        break;
      }

      case "lateral-raise": {
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.1, 0, 0.18 + s * 1.38);
          rightArmRef.current.rotation.set(-0.1, 0, -0.18 - s * 1.38);
        }
        break;
      }

      case "front-raise": {
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.12 - s * 1.45, 0, 0.14);
          rightArmRef.current.rotation.set(-0.12 - s * 1.45, 0, -0.14);
        }
        break;
      }

      case "plank": {
        if (pelvisRef.current) {
          pelvisRef.current.position.set(0, 0.34 + Math.sin(progress) * 0.012, 0.14);
          pelvisRef.current.rotation.set(Math.PI / 2 - 0.12, 0, 0);
        }
        if (headRef.current) headRef.current.rotation.x = -0.45;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-1.42, 0, 0.1);
          rightArmRef.current.rotation.set(-1.42, 0, -0.1);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -1.45;
          rightForearmRef.current.rotation.x = -1.45;
        }
        break;
      }

      case "crunch": {
        if (pelvisRef.current) {
          pelvisRef.current.position.set(0, 0.12, 0.1);
          pelvisRef.current.rotation.set(-Math.PI / 2, 0, 0);
        }
        if (torsoRef.current) torsoRef.current.rotation.x = 0.08 + s * 0.55;
        if (headRef.current) headRef.current.rotation.x = 0.2 + s * 0.2;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = 1.1;
          rightLegRef.current.rotation.x = 1.1;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 1.6;
          rightShinRef.current.rotation.x = 1.6;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-1.6, 0, 0.55);
          rightArmRef.current.rotation.set(-1.6, 0, -0.55);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -1.5;
          rightForearmRef.current.rotation.x = -1.5;
        }
        break;
      }

      case "hanging-leg-raise": {
        if (pelvisRef.current) pelvisRef.current.position.y = 0.72;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-2.95, 0, 0.26);
          rightArmRef.current.rotation.set(-2.95, 0, -0.26);
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -s * 1.45;
          rightLegRef.current.rotation.x = -s * 1.45;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = 0.15;
          rightShinRef.current.rotation.x = 0.15;
        }
        break;
      }

      case "kettlebell-swing": {
        const hinge = 1 - s;
        if (torsoRef.current) torsoRef.current.rotation.x = hinge * 0.72;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -hinge * 0.38;
          rightLegRef.current.rotation.x = -hinge * 0.38;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = hinge * 0.36;
          rightShinRef.current.rotation.x = hinge * 0.36;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.15 - s * 1.45, 0, 0.08);
          rightArmRef.current.rotation.set(-0.15 - s * 1.45, 0, -0.08);
        }
        if (equipmentRef.current) {
          equipmentRef.current.position.set(0, 0.56 + s * 0.65, 0.12 + s * 0.48);
        }
        break;
      }

      case "mountain-climber": {
        const stride = Math.sin(progress);
        if (pelvisRef.current) {
          pelvisRef.current.position.set(0, 0.38, 0.12);
          pelvisRef.current.rotation.set(Math.PI / 2 - 0.14, 0, 0);
        }
        if (headRef.current) headRef.current.rotation.x = -0.45;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-1.38, 0, 0.15);
          rightArmRef.current.rotation.set(-1.38, 0, -0.15);
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -0.1 - Math.max(0, stride) * 0.95;
          rightLegRef.current.rotation.x = -0.1 - Math.max(0, -stride) * 0.95;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = Math.max(0, stride) * 1.1;
          rightShinRef.current.rotation.x = Math.max(0, -stride) * 1.1;
        }
        break;
      }

      case "burpee": {
        const sq = s;
        if (pelvisRef.current) pelvisRef.current.position.y = -sq * 0.32;
        if (torsoRef.current) torsoRef.current.rotation.x = sq * 0.48;
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -sq * 1.05;
          rightLegRef.current.rotation.x = -sq * 1.05;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = sq * 1.15;
          rightShinRef.current.rotation.x = sq * 1.15;
        }
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-sq * 1.35 - (1 - sq) * 2.5, 0, 0.25);
          rightArmRef.current.rotation.set(-sq * 1.35 - (1 - sq) * 2.5, 0, -0.25);
        }
        break;
      }

      case "sprint": {
        const stride = Math.sin(progress);
        if (pelvisRef.current) pelvisRef.current.position.y = Math.abs(stride) * 0.05;
        if (torsoRef.current) torsoRef.current.rotation.x = 0.16;
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(stride * 0.85, 0, 0.16);
          rightArmRef.current.rotation.set(-stride * 0.85, 0, -0.16);
        }
        if (leftForearmRef.current && rightForearmRef.current) {
          leftForearmRef.current.rotation.x = -1.3;
          rightForearmRef.current.rotation.x = -1.3;
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -stride * 0.72;
          rightLegRef.current.rotation.x = stride * 0.72;
        }
        if (leftShinRef.current && rightShinRef.current) {
          leftShinRef.current.rotation.x = Math.max(0, -stride) * 0.95 + 0.2;
          rightShinRef.current.rotation.x = Math.max(0, stride) * 0.95 + 0.2;
        }
        break;
      }

      case "mobility":
      default: {
        if (pelvisRef.current) pelvisRef.current.position.y = -s * 0.14;
        if (torsoRef.current) torsoRef.current.rotation.set(0.22 * s, 0.45 * s, 0);
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.set(-0.6 - s * 1.4, 0, 0.25);
          rightArmRef.current.rotation.set(-0.35, 0, -0.2);
        }
        if (leftLegRef.current && rightLegRef.current) {
          leftLegRef.current.rotation.x = -0.35 * s;
          rightLegRef.current.rotation.x = 0.25 * s;
        }
        break;
      }
    }
  });

  const SculptedMuscle = ({
    muscle,
    position,
    rotation = [0, 0, 0],
    scale = [1, 1, 1],
    shape = "sphere",
    args,
  }: {
    muscle: string;
    position: [number, number, number];
    rotation?: [number, number, number];
    scale?: [number, number, number];
    shape?: "sphere" | "capsule" | "box";
    args: [number, number, number];
  }) => {
    const mat = muscleMaterials[muscle] ?? skinMat;
    return (
      <mesh
        position={position}
        rotation={rotation}
        scale={scale}
        material={mat}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectMuscle?.(muscle);
        }}
      >
        {shape === "sphere" && <sphereGeometry args={[args[0], 20, 20]} />}
        {shape === "capsule" && <capsuleGeometry args={[args[0], args[1], 12, 20]} />}
        {shape === "box" && <boxGeometry args={args} />}
      </mesh>
    );
  };

  const eq: EquipmentType = profile.equipment;
  const showDumbbells = eq === "dumbbells" || eq === "dumbbell-bench" || eq === "incline-bench";
  const showBarbell = eq === "barbell" || eq === "barbell-bench" || eq === "squat-rack";
  const showKettlebell = eq === "kettlebell";

  return (
    <group ref={rootRef} position={[0, -0.02, 0]}>
      {/* Dark Gym Equipment Context */}
      {eq === "barbell-bench" || eq === "dumbbell-bench" ? <WeightBench /> : null}
      {eq === "incline-bench" ? <WeightBench inclineAngle={0.48} /> : null}
      {eq === "pullup-rig" ? <PullUpRig /> : null}
      {eq === "squat-rack" ? <SquatRack /> : null}
      {eq === "cable-pulldown" ? <CableStation mode="pulldown" /> : null}
      {eq === "cable-row" ? <CableStation mode="row" /> : null}
      {eq === "cable-triceps" ? <CableStation mode="triceps" /> : null}
      {eq === "leg-press-machine" ? <LegPressFrame /> : null}
      {eq === "mat" ? <ExerciseMat /> : null}

      {/* Dynamic Barbell / Kettlebell */}
      {showBarbell && (
        <group ref={equipmentRef} position={[0, 1.38, -0.09]}>
          <BarbellMesh barLength={1.86} />
        </group>
      )}
      {eq === "cable-pulldown" && (
        <group ref={equipmentRef} position={[0, 1.98, 0.06]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 1.05, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}
      {showKettlebell && (
        <group ref={equipmentRef} position={[0, 0.65, 0.28]}>
          <KettlebellMesh />
        </group>
      )}

      {/* Sculpted Anatomical Athlete */}
      <group ref={pelvisRef}>
        {/* Pelvis / Compression Shorts */}
        <mesh position={[0, 0.84, 0]} scale={[1.15, 0.88, 0.86]} material={shortsMat} castShadow>
          <sphereGeometry args={[0.165, 22, 22]} />
        </mesh>
        <mesh position={[0, 0.94, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.162, 0.011, 10, 32]} />
          <meshStandardMaterial color="#B6F536" emissive="#B6F536" emissiveIntensity={0.4} />
        </mesh>
        {/* Glutes */}
        <SculptedMuscle muscle="glutes" position={[-0.078, 0.81, -0.088]} scale={[1, 1.05, 0.9]} args={[0.092, 0, 0]} />
        <SculptedMuscle muscle="glutes" position={[0.078, 0.81, -0.088]} scale={[1, 1.05, 0.9]} args={[0.092, 0, 0]} />

        {/* Torso */}
        <group position={[0, 0.94, 0]} ref={torsoRef}>
          {/* Sculpted anatomical torso core */}
          <mesh position={[0, 0.24, 0]} scale={[1.12, 1.2, 0.78]} material={skinMat} castShadow>
            <capsuleGeometry args={[0.15, 0.26, 14, 24]} />
          </mesh>

          {/* Neon posture alignment laser */}
          <Line
            points={[
              [-0.17, 0.02, 0.02],
              [-0.18, 0.42, 0.01],
            ]}
            color="#36D9F5"
            lineWidth={1.6}
            transparent
            opacity={0.75}
          />
          <Line
            points={[
              [0.17, 0.02, 0.02],
              [0.18, 0.42, 0.01],
            ]}
            color="#B6F536"
            lineWidth={1.6}
            transparent
            opacity={0.75}
          />

          {/* Core / Six-pack */}
          {[0.08, 0.16, 0.24].map((y, idx) => (
            <React.Fragment key={idx}>
              <SculptedMuscle muscle="core" position={[-0.044, y, 0.112]} scale={[0.92, 0.7, 0.52]} args={[0.052, 0, 0]} />
              <SculptedMuscle muscle="core" position={[0.044, y, 0.112]} scale={[0.92, 0.7, 0.52]} args={[0.052, 0, 0]} />
            </React.Fragment>
          ))}

          {/* Pectorals */}
          <SculptedMuscle muscle="chest" position={[-0.092, 0.36, 0.096]} scale={[1.2, 0.86, 0.66]} args={[0.094, 0, 0]} />
          <SculptedMuscle muscle="chest" position={[0.092, 0.36, 0.096]} scale={[1.2, 0.86, 0.66]} args={[0.094, 0, 0]} />

          {/* Back / Lats & Traps */}
          <SculptedMuscle muscle="back" position={[-0.11, 0.32, -0.085]} rotation={[0, 0, -0.2]} scale={[1.06, 1.38, 0.64]} args={[0.088, 0, 0]} />
          <SculptedMuscle muscle="back" position={[0.11, 0.32, -0.085]} rotation={[0, 0, 0.2]} scale={[1.06, 1.38, 0.64]} args={[0.088, 0, 0]} />

          {/* Neck & Sculpted Head */}
          <group position={[0, 0.51, 0]} ref={headRef}>
            <mesh position={[0, 0.05, 0]} material={skinMat} castShadow>
              <cylinderGeometry args={[0.056, 0.068, 0.11, 16]} />
            </mesh>
            <mesh position={[0, 0.19, 0.01]} scale={[0.92, 1.12, 1]} material={skinMat} castShadow>
              <sphereGeometry args={[0.112, 24, 24]} />
            </mesh>
          </group>

          {/* Left Arm */}
          <group position={[-0.25, 0.41, 0]} ref={leftArmRef}>
            <SculptedMuscle muscle="shoulders" position={[0, 0.02, 0]} scale={[1.06, 1.14, 1]} args={[0.088, 0, 0]} />
            <SculptedMuscle muscle="biceps" position={[0, -0.14, 0.022]} shape="capsule" args={[0.056, 0.17, 0]} />
            <SculptedMuscle muscle="triceps" position={[0, -0.14, -0.028]} shape="capsule" args={[0.052, 0.16, 0]} />
            <group position={[0, -0.29, 0]} ref={leftForearmRef}>
              <mesh material={skinMat}>
                <sphereGeometry args={[0.052, 16, 16]} />
              </mesh>
              <SculptedMuscle muscle="forearms" position={[0, -0.14, 0]} shape="capsule" args={[0.045, 0.18, 0]} />
              <mesh position={[0, -0.3, 0.02]} scale={[0.85, 1.15, 0.55]} material={skinMat}>
                <sphereGeometry args={[0.048, 14, 14]} />
              </mesh>
              {showDumbbells && <DumbbellMesh position={[0, -0.31, 0.03]} />}
            </group>
          </group>

          {/* Right Arm */}
          <group position={[0.25, 0.41, 0]} ref={rightArmRef}>
            <SculptedMuscle muscle="shoulders" position={[0, 0.02, 0]} scale={[1.06, 1.14, 1]} args={[0.088, 0, 0]} />
            <SculptedMuscle muscle="biceps" position={[0, -0.14, 0.022]} shape="capsule" args={[0.056, 0.17, 0]} />
            <SculptedMuscle muscle="triceps" position={[0, -0.14, -0.028]} shape="capsule" args={[0.052, 0.16, 0]} />
            <group position={[0, -0.29, 0]} ref={rightForearmRef}>
              <mesh material={skinMat}>
                <sphereGeometry args={[0.052, 16, 16]} />
              </mesh>
              <SculptedMuscle muscle="forearms" position={[0, -0.14, 0]} shape="capsule" args={[0.045, 0.18, 0]} />
              <mesh position={[0, -0.3, 0.02]} scale={[0.85, 1.15, 0.55]} material={skinMat}>
                <sphereGeometry args={[0.048, 14, 14]} />
              </mesh>
              {showDumbbells && <DumbbellMesh position={[0, -0.31, 0.03]} />}
            </group>
          </group>
        </group>

        {/* Left Leg */}
        <group position={[-0.105, 0.78, 0]} ref={leftLegRef}>
          <mesh position={[0, -0.06, 0]} scale={[1.02, 1.25, 0.95]} material={shortsMat} castShadow>
            <capsuleGeometry args={[0.095, 0.12, 12, 20]} />
          </mesh>
          <SculptedMuscle muscle="quadriceps" position={[0, -0.2, 0.025]} shape="capsule" args={[0.078, 0.23, 0]} />
          <SculptedMuscle muscle="hamstrings" position={[0, -0.2, -0.03]} shape="capsule" args={[0.068, 0.22, 0]} />
          <group position={[0, -0.39, 0]} ref={leftShinRef}>
            <mesh material={skinMat}>
              <sphereGeometry args={[0.064, 16, 16]} />
            </mesh>
            <SculptedMuscle muscle="calves" position={[0, -0.18, -0.012]} shape="capsule" args={[0.058, 0.22, 0]} />
            <mesh position={[0, -0.37, 0.045]} scale={[0.82, 0.45, 1.55]} material={skinMat}>
              <sphereGeometry args={[0.056, 14, 14]} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group position={[0.105, 0.78, 0]} ref={rightLegRef}>
          <mesh position={[0, -0.06, 0]} scale={[1.02, 1.25, 0.95]} material={shortsMat} castShadow>
            <capsuleGeometry args={[0.095, 0.12, 12, 20]} />
          </mesh>
          <SculptedMuscle muscle="quadriceps" position={[0, -0.2, 0.025]} shape="capsule" args={[0.078, 0.23, 0]} />
          <SculptedMuscle muscle="hamstrings" position={[0, -0.2, -0.03]} shape="capsule" args={[0.068, 0.22, 0]} />
          <group position={[0, -0.39, 0]} ref={rightShinRef}>
            <mesh material={skinMat}>
              <sphereGeometry args={[0.064, 16, 16]} />
            </mesh>
            <SculptedMuscle muscle="calves" position={[0, -0.18, -0.012]} shape="capsule" args={[0.058, 0.22, 0]} />
            <mesh position={[0, -0.37, 0.045]} scale={[0.82, 0.45, 1.55]} material={skinMat}>
              <sphereGeometry args={[0.056, 14, 14]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/* ---------------- Reusable Exercise3DViewer Component ---------------- */

export function Exercise3DViewer({
  slug,
  targetMuscle,
  secondaryMuscles = [],
  animationKey,
  exerciseName,
  equipmentName,
  onSelectMuscle,
  reducedMotion = false,
  compact = false,
}: Exercise3DViewerProps) {
  const [preset, setPreset] = useState<CameraPreset>("front");
  const [playing, setPlaying] = useState(!reducedMotion);
  const [loop, setLoop] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [restartToken, setRestartToken] = useState(0);
  const [phase, setPhase] = useState<MovementPhase>("Holding");
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(hasWebGL());
  }, []);

  const profile = useMemo(
    () =>
      resolveExerciseAnimation({
        slug,
        name: exerciseName,
        animationKey,
        muscleGroup: targetMuscle,
        secondaryMuscles,
        equipment: equipmentName,
      }),
    [slug, exerciseName, animationKey, targetMuscle, secondaryMuscles, equipmentName]
  );

  const phaseColor =
    phase === "Lifting"
      ? "border-[#FF5722]/40 bg-[#FF5722]/15 text-[#FF7A50]"
      : phase === "Lowering"
      ? "border-[#36D9F5]/40 bg-[#36D9F5]/15 text-[#36D9F5]"
      : "border-[#B6F536]/40 bg-[#B6F536]/15 text-[#B6F536]";

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-4 z-50 flex flex-col rounded-3xl border border-[#263140] bg-[#0B0F14] p-4 shadow-2xl"
          : "relative flex flex-col rounded-2xl border border-[#263140] bg-gradient-to-b from-[#151B23] to-[#0B0F14] p-3"
      }
    >
      {/* Top Controls Bar */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(["front", "side", "rear"] as CameraPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPreset(p)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition ${
                preset === p
                  ? "bg-[#B6F536] text-[#0B0F14]"
                  : "border border-[#263140] bg-[#151B23] text-[#94A3B8] hover:text-[#F4F7FB]"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#263140] bg-[#151B23] px-2.5 py-1 text-xs text-[#F4F7FB] hover:border-[#36D9F5]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Play"}
          </button>

          <button
            type="button"
            onClick={() => {
              setRestartToken((t) => t + 1);
              setPlaying(true);
            }}
            aria-label="Restart animation"
            title="Restart"
            className="rounded-lg border border-[#263140] bg-[#151B23] p-1.5 text-[#94A3B8] hover:text-[#F4F7FB]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setLoop((l) => !l)}
            aria-label="Toggle loop"
            title="Loop"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs transition ${
              loop
                ? "border-[#B6F536]/50 bg-[#B6F536]/15 text-[#B6F536]"
                : "border-[#263140] bg-[#151B23] text-[#94A3B8]"
            }`}
          >
            <Repeat className="h-3 w-3" />
            Loop
          </button>

          {[0.5, 1, 1.5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`rounded-lg px-2 py-1 text-xs font-medium ${
                speed === s
                  ? "bg-[#36D9F5]/20 text-[#36D9F5] border border-[#36D9F5]/40"
                  : "border border-[#263140] bg-[#151B23] text-[#94A3B8]"
              }`}
            >
              {s}×
            </button>
          ))}

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label="Toggle fullscreen"
            className="rounded-lg border border-[#263140] bg-[#151B23] p-1.5 text-[#94A3B8] hover:text-[#F4F7FB]"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* 3D Viewport */}
      <div
        className={`relative w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#171e29] via-[#101620] to-[#0B0F14] ${
          fullscreen ? "flex-1" : compact ? "h-[260px]" : "h-[360px]"
        }`}
      >
        {!webglOk ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl border border-[#263140] bg-[#151B23] p-5 max-w-sm space-y-2">
              <div className="text-sm font-bold text-[#F4F7FB]">
                {exerciseName ?? profile.label}
              </div>
              <p className="text-xs text-[#94A3B8]">
                Lightweight 2D fallback active (WebGL unavailable). Primary:{" "}
                <span className="text-[#FF7A50] font-semibold capitalize">
                  {profile.primaryMuscles.join(", ")}
                </span>
              </p>
            </div>
          </div>
        ) : (
          <Canvas shadows camera={{ position: [0.65, 1.1, 3.25], fov: 42 }}>
            <color attach="background" args={["#0e131b"]} />
            <fog attach="fog" args={["#0e131b", 6.5, 15]} />
            <CameraRig preset={preset} />

            {/* Studio + FitQuest Accent Lighting */}
            <ambientLight intensity={0.78} />
            <hemisphereLight args={["#f4f7fb", "#151B23", 0.55]} />
            <directionalLight
              position={[3.2, 5.2, 3.8]}
              intensity={1.7}
              color="#ffffff"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <pointLight position={[-2.6, 2.2, 1.8]} intensity={1.1} color="#36D9F5" />
            <pointLight position={[2.6, 1.8, -2.0]} intensity={1.0} color="#A779FF" />
            <pointLight position={[0, 1.5, 2.6]} intensity={0.75} color="#B6F536" />

            {/* Subtle 3D Gym Platform */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
              <circleGeometry args={[1.65, 48]} />
              <meshStandardMaterial color="#141a24" metalness={0.35} roughness={0.65} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]}>
              <ringGeometry args={[1.6, 1.65, 64]} />
              <meshStandardMaterial color="#B6F536" emissive="#B6F536" emissiveIntensity={0.45} />
            </mesh>

            <SculptedAnatomicalAthlete
              profile={profile}
              playing={playing}
              loop={loop}
              speed={speed}
              restartToken={restartToken}
              onSelectMuscle={onSelectMuscle}
              onPhaseChange={setPhase}
            />

            <ContactShadows position={[0, -0.01, 0]} opacity={0.55} scale={5} blur={2.1} far={3} />
            <OrbitControls
              target={[0, 0.72, 0]}
              enablePan
              enableZoom
              minDistance={1.7}
              maxDistance={5.5}
              maxPolarAngle={Math.PI * 0.52}
            />
          </Canvas>
        )}

        {/* Top-left Exercise & Equipment Overlay */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {exerciseName && (
            <span className="rounded-lg border border-[#263140] bg-[#0B0F14]/85 px-2.5 py-1 text-xs font-bold text-[#F4F7FB] backdrop-blur-md">
              {exerciseName}
            </span>
          )}
          {equipmentName && (
            <span className="rounded-lg border border-[#36D9F5]/30 bg-[#0B0F14]/80 px-2 py-1 text-[11px] font-medium text-[#36D9F5] backdrop-blur-md">
              {equipmentName}
            </span>
          )}
        </div>

        {/* Top-right Live Movement Phase Indicator */}
        <div className="pointer-events-none absolute right-3 top-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${phaseColor}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
            {phase}
          </span>
        </div>

        {/* Bottom-left Muscle Activation Legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#263140] bg-[#0B0F14]/85 px-3 py-1.5 text-[11px] backdrop-blur-md">
          <span className="flex items-center gap-1.5 text-[#F4F7FB]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5722] shadow-[0_0_8px_#FF5722]" />
            Primary:{" "}
            <strong className="capitalize">
              {profile.primaryMuscles.map((m) => m.replace("_", " ")).join(", ")}
            </strong>
          </span>
          {profile.secondaryMuscles.length > 0 && (
            <span className="flex items-center gap-1.5 text-[#94A3B8]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF9F43]" />
              Secondary:{" "}
              <span className="capitalize text-[#F4F7FB]">
                {profile.secondaryMuscles.join(", ")}
              </span>
            </span>
          )}
        </div>
      </div>

      <p className="mt-2 text-center text-[11px] text-[#94A3B8]">
        Drag to rotate 360° • Scroll or pinch to zoom • Tap muscles to filter • Press Play/Pause or adjust speed
      </p>
    </div>
  );
}
