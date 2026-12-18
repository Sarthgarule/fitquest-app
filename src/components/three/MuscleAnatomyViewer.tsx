"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from "lucide-react";

export type CameraPreset = "front" | "side" | "rear";

interface MuscleAnatomyViewerProps {
  targetMuscle?: string;
  secondaryMuscles?: string[];
  animationKey?: string;
  onSelectMuscle?: (muscle: string) => void;
  reducedMotion?: boolean;
}

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  useEffect(() => {
    if (preset === "front") camera.position.set(0, 0.7, 3.6);
    if (preset === "side") camera.position.set(3.6, 0.7, 0);
    if (preset === "rear") camera.position.set(0, 0.7, -3.6);
    camera.lookAt(0, 0.55, 0);
  }, [preset, camera]);
  return null;
}

function AnatomyFigure({
  targetMuscle,
  secondaryMuscles = [],
  animationKey = "default",
  playing,
  speed,
  onSelectMuscle,
}: {
  targetMuscle?: string;
  secondaryMuscles?: string[];
  animationKey?: string;
  playing: boolean;
  speed: number;
  onSelectMuscle?: (muscle: string) => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (playing) {
      timeRef.current += delta * speed * 2.2;
    }
    const t = timeRef.current;
    const wave = (Math.sin(t) + 1) * 0.5; // 0..1

    // Reset transforms
    if (rootRef.current) {
      rootRef.current.position.y = 0;
      rootRef.current.rotation.x = 0;
    }
    if (torsoRef.current) torsoRef.current.rotation.x = 0;
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.set(0, 0, 0);
      rightArmRef.current.rotation.set(0, 0, 0);
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.set(0, 0, 0);
      rightLegRef.current.rotation.set(0, 0, 0);
    }

    if (animationKey === "squat" && rootRef.current && leftLegRef.current && rightLegRef.current) {
      rootRef.current.position.y = -wave * 0.35;
      leftLegRef.current.rotation.x = -wave * 0.55;
      rightLegRef.current.rotation.x = -wave * 0.55;
    } else if (animationKey === "press" && leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -Math.PI / 2 + wave * 0.6;
      rightArmRef.current.rotation.x = -Math.PI / 2 + wave * 0.6;
    } else if (animationKey === "overhead" && leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -Math.PI * 0.85 - wave * 0.25;
      rightArmRef.current.rotation.x = -Math.PI * 0.85 - wave * 0.25;
    } else if (animationKey === "curl" && leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -wave * 1.15;
      rightArmRef.current.rotation.x = -wave * 1.15;
    } else if (animationKey === "pull" && leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -Math.PI * 0.9 + wave * 0.85;
      rightArmRef.current.rotation.x = -Math.PI * 0.9 + wave * 0.85;
    } else if (animationKey === "hinge" && torsoRef.current) {
      torsoRef.current.rotation.x = wave * 0.55;
    } else if (animationKey === "plank" && rootRef.current) {
      rootRef.current.rotation.x = Math.PI / 2.2;
      rootRef.current.position.y = 0.2 + Math.sin(t * 0.5) * 0.02;
    }
  });

  const getColor = (muscle: string) => {
    if (targetMuscle === muscle) return "#B6F536";
    if (secondaryMuscles.includes(muscle)) return "#36D9F5";
    return "#2A3647";
  };

  const getEmissive = (muscle: string) => {
    if (targetMuscle === muscle) return "#B6F536";
    if (secondaryMuscles.includes(muscle)) return "#36D9F5";
    return "#000000";
  };

  const getIntensity = (muscle: string) => {
    if (targetMuscle === muscle) return 0.75;
    if (secondaryMuscles.includes(muscle)) return 0.45;
    return 0;
  };

  const MuscleMesh = ({
    muscle,
    position,
    args,
    type = "box",
  }: {
    muscle: string;
    position: [number, number, number];
    args: [number, number, number];
    type?: "box" | "cylinder" | "sphere";
  }) => (
    <mesh
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelectMuscle?.(muscle);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {type === "box" && <boxGeometry args={args} />}
      {type === "cylinder" && <cylinderGeometry args={[args[0], args[1], args[2], 16]} />}
      {type === "sphere" && <sphereGeometry args={[args[0], 16, 16]} />}
      <meshStandardMaterial
        color={getColor(muscle)}
        emissive={getEmissive(muscle)}
        emissiveIntensity={getIntensity(muscle)}
        roughness={0.35}
        metalness={0.3}
      />
    </mesh>
  );

  return (
    <group ref={rootRef} position={[0, -0.1, 0]}>
      <group ref={torsoRef} position={[0, 0.4, 0]}>
        {/* Head */}
        <mesh position={[0, 1.15, 0]}>
          <sphereGeometry args={[0.19, 24, 24]} />
          <meshStandardMaterial color="#1E293B" roughness={0.4} />
        </mesh>

        {/* Chest (Front) */}
        <MuscleMesh muscle="chest" position={[0, 0.68, 0.08]} args={[0.46, 0.24, 0.14]} />
        {/* Back (Rear) */}
        <MuscleMesh muscle="back" position={[0, 0.66, -0.09]} args={[0.48, 0.34, 0.12]} />
        {/* Core */}
        <MuscleMesh muscle="core" position={[0, 0.34, 0.07]} args={[0.32, 0.32, 0.12]} />
        {/* Glutes (Rear) */}
        <MuscleMesh muscle="glutes" position={[0, 0.06, -0.09]} args={[0.38, 0.2, 0.14]} />

        {/* Left & Right Shoulders */}
        <MuscleMesh muscle="shoulders" position={[-0.33, 0.78, 0]} args={[0.11, 0.11, 0.11]} type="sphere" />
        <MuscleMesh muscle="shoulders" position={[0.33, 0.78, 0]} args={[0.11, 0.11, 0.11]} type="sphere" />

        {/* Left Arm */}
        <group position={[-0.35, 0.74, 0]} ref={leftArmRef}>
          <MuscleMesh muscle="biceps" position={[0, -0.18, 0.04]} args={[0.075, 0.065, 0.28]} type="cylinder" />
          <MuscleMesh muscle="triceps" position={[0, -0.18, -0.04]} args={[0.07, 0.06, 0.28]} type="cylinder" />
          <MuscleMesh muscle="forearms" position={[0, -0.46, 0]} args={[0.058, 0.045, 0.28]} type="cylinder" />
        </group>

        {/* Right Arm */}
        <group position={[0.35, 0.74, 0]} ref={rightArmRef}>
          <MuscleMesh muscle="biceps" position={[0, -0.18, 0.04]} args={[0.075, 0.065, 0.28]} type="cylinder" />
          <MuscleMesh muscle="triceps" position={[0, -0.18, -0.04]} args={[0.07, 0.06, 0.28]} type="cylinder" />
          <MuscleMesh muscle="forearms" position={[0, -0.46, 0]} args={[0.058, 0.045, 0.28]} type="cylinder" />
        </group>
      </group>

      {/* Left Leg */}
      <group position={[-0.14, 0.34, 0]} ref={leftLegRef}>
        <MuscleMesh muscle="quadriceps" position={[0, -0.22, 0.04]} args={[0.1, 0.08, 0.42]} type="cylinder" />
        <MuscleMesh muscle="hamstrings" position={[0, -0.22, -0.04]} args={[0.09, 0.075, 0.42]} type="cylinder" />
        <MuscleMesh muscle="calves" position={[0, -0.64, -0.02]} args={[0.07, 0.05, 0.38]} type="cylinder" />
      </group>

      {/* Right Leg */}
      <group position={[0.14, 0.34, 0]} ref={rightLegRef}>
        <MuscleMesh muscle="quadriceps" position={[0, -0.22, 0.04]} args={[0.1, 0.08, 0.42]} type="cylinder" />
        <MuscleMesh muscle="hamstrings" position={[0, -0.22, -0.04]} args={[0.09, 0.075, 0.42]} type="cylinder" />
        <MuscleMesh muscle="calves" position={[0, -0.64, -0.02]} args={[0.07, 0.05, 0.38]} type="cylinder" />
      </group>
    </group>
  );
}

export function MuscleAnatomyViewer({
  targetMuscle,
  secondaryMuscles = [],
  animationKey = "default",
  onSelectMuscle,
  reducedMotion = false,
}: MuscleAnatomyViewerProps) {
  const [preset, setPreset] = useState<CameraPreset>("front");
  const [playing, setPlaying] = useState(!reducedMotion);
  const [speed, setSpeed] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-4 z-50 flex flex-col rounded-3xl border border-[#263140] bg-[#0B0F14] p-4 shadow-2xl"
          : "relative flex flex-col rounded-2xl border border-[#263140] bg-[#0B0F14]/90 p-3"
      }
    >
      {/* Top Controls */}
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

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            className="flex items-center gap-1 rounded-lg border border-[#263140] bg-[#151B23] px-2.5 py-1 text-xs text-[#F4F7FB] hover:border-[#36D9F5]"
            aria-label={playing ? "Pause animation" : "Play animation"}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(true);
              setPreset("front");
            }}
            className="rounded-lg border border-[#263140] bg-[#151B23] p-1.5 text-[#94A3B8] hover:text-[#F4F7FB]"
            aria-label="Replay and reset view"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="rounded-lg border border-[#263140] bg-[#151B23] px-2 py-1 text-xs text-[#F4F7FB]"
            aria-label="Animation speed"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
          </select>
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="rounded-lg border border-[#263140] bg-[#151B23] p-1.5 text-[#94A3B8] hover:text-[#F4F7FB]"
            aria-label="Toggle fullscreen"
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className={fullscreen ? "flex-1 min-h-0" : "h-[340px] w-full"}>
        <Canvas camera={{ position: [0, 0.7, 3.6], fov: 44 }} dpr={[1, 2]}>
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 6, 5]} intensity={1.4} />
          <pointLight position={[-3, 2, -3]} intensity={1.1} color="#36D9F5" />
          <CameraRig preset={preset} />
          <AnatomyFigure
            targetMuscle={targetMuscle}
            secondaryMuscles={secondaryMuscles}
            animationKey={animationKey}
            playing={playing}
            speed={speed}
            onSelectMuscle={onSelectMuscle}
          />
          <OrbitControls enableDamping dampingFactor={0.08} />
        </Canvas>
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B6F536]" /> Target Muscle
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#36D9F5]" /> Secondary
          </span>
        </div>
        <span>Click any muscle group • Drag to orbit • Scroll to zoom</span>
      </div>
    </div>
  );
}
