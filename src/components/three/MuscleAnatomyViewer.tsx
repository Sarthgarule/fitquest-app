"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from "lucide-react";

export type CameraPreset = "front" | "side" | "rear";

interface MuscleAnatomyViewerProps {
  targetMuscle?: string;
  secondaryMuscles?: string[];
  animationKey?: string;
  exerciseName?: string;
  equipmentName?: string;
  onSelectMuscle?: (muscle: string) => void;
  reducedMotion?: boolean;
}

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  useEffect(() => {
    if (preset === "front") camera.position.set(0.35, 0.95, 3.4);
    if (preset === "side") camera.position.set(3.4, 0.9, 0.4);
    if (preset === "rear") camera.position.set(-0.35, 0.95, -3.4);
    camera.lookAt(0, 0.65, 0);
  }, [preset, camera]);
  return null;
}

function BarbellMesh({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  barLength = 1.9,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  barLength?: number;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Chrome Olympic Bar */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, barLength, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
      </mesh>
      {/* Left Plates */}
      {[-barLength / 2 + 0.16, -barLength / 2 + 0.23].map((x, idx) => (
        <mesh key={`lp-${idx}`} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[idx === 0 ? 0.22 : 0.18, idx === 0 ? 0.22 : 0.18, 0.045, 24]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[-barLength / 2 + 0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.225, 0.225, 0.008, 24]} />
        <meshStandardMaterial color="#B6F536" emissive="#B6F536" emissiveIntensity={0.35} />
      </mesh>
      {/* Right Plates */}
      {[barLength / 2 - 0.16, barLength / 2 - 0.23].map((x, idx) => (
        <mesh key={`rp-${idx}`} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[idx === 0 ? 0.22 : 0.18, idx === 0 ? 0.22 : 0.18, 0.045, 24]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[barLength / 2 - 0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.225, 0.225, 0.008, 24]} />
        <meshStandardMaterial color="#B6F536" emissive="#B6F536" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
}

function DumbbellMesh({ position = [0, 0, 0] }: { position?: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.22, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.09, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.06, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.09, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.06, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
      </mesh>
    </group>
  );
}

function WeightBench() {
  return (
    <group position={[0, 0, -0.05]}>
      {/* Padded Cushion */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.08, 1.25]} />
        <meshStandardMaterial color="#1a2230" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* Steel Frame */}
      <mesh position={[0, 0.21, -0.45]}>
        <boxGeometry args={[0.08, 0.42, 0.08]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.21, 0.45]}>
        <boxGeometry args={[0.08, 0.42, 0.08]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.02, -0.45]}>
        <boxGeometry args={[0.42, 0.04, 0.08]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.02, 0.45]}>
        <boxGeometry args={[0.42, 0.04, 0.08]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Rack Uprights */}
      <mesh position={[-0.48, 0.6, -0.48]}>
        <boxGeometry args={[0.06, 1.2, 0.06]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0.48, 0.6, -0.48]}>
        <boxGeometry args={[0.06, 1.2, 0.06]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}

function PullUpRig() {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[-0.65, 1.15, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 2.3, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0.65, 1.15, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 2.3, 12]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.026, 0.026, 1.36, 16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

function SquatRack() {
  return (
    <group position={[0, 0, -0.15]}>
      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[0.06, 1.9, 0.06]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.02, 0.25]}>
            <boxGeometry args={[0.08, 0.04, 0.7]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ExerciseMat() {
  return (
    <mesh position={[0, 0.015, 0]} receiveShadow>
      <boxGeometry args={[0.9, 0.03, 2.1]} />
      <meshStandardMaterial color="#1e293b" roughness={0.85} />
    </mesh>
  );
}

function AnatomicalFigure({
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
  const torsoRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);
  const barbellRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);
  const [pulse, setPulse] = useState(0);

  const tendonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e2e8f0",
        roughness: 0.45,
        metalness: 0.08,
      }),
    []
  );

  useFrame((_, delta) => {
    if (playing) {
      timeRef.current += delta * speed * 2.0;
    }
    const t = timeRef.current;
    // Smooth eased 0..1 wave
    const raw = (Math.sin(t - Math.PI / 2) + 1) * 0.5;
    const wave = raw * raw * (3 - 2 * raw);
    setPulse(0.65 + Math.sin(t * 2) * 0.25);

    // Reset all joints cleanly
    if (rootRef.current) {
      rootRef.current.position.set(0, 0, 0);
      rootRef.current.rotation.set(0, 0, 0);
    }
    if (torsoRef.current) torsoRef.current.rotation.set(0, 0, 0);
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.set(0, 0, 0.12);
      rightArmRef.current.rotation.set(0, 0, -0.12);
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.set(0, 0, 0);
      rightForearmRef.current.rotation.set(0, 0, 0);
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.set(0, 0, 0);
      rightLegRef.current.rotation.set(0, 0, 0);
    }
    if (leftShinRef.current && rightShinRef.current) {
      leftShinRef.current.rotation.set(0, 0, 0);
      rightShinRef.current.rotation.set(0, 0, 0);
    }

    if (animationKey === "press" && rootRef.current && leftArmRef.current && rightArmRef.current && leftForearmRef.current && rightForearmRef.current) {
      // Lying horizontally on weight bench
      rootRef.current.rotation.x = -Math.PI / 2;
      rootRef.current.position.set(0, 0.54, 0.45);
      const pressAngle = -Math.PI / 2 + wave * 0.55;
      leftArmRef.current.rotation.x = pressAngle;
      rightArmRef.current.rotation.x = pressAngle;
      leftForearmRef.current.rotation.x = -(1 - wave) * 0.9;
      rightForearmRef.current.rotation.x = -(1 - wave) * 0.9;
      if (barbellRef.current) {
        barbellRef.current.position.set(0, 0.85 + wave * 0.32, -0.12);
      }
    } else if (animationKey === "squat" && rootRef.current && torsoRef.current && leftLegRef.current && rightLegRef.current && leftShinRef.current && rightShinRef.current) {
      rootRef.current.position.y = -wave * 0.36;
      torsoRef.current.rotation.x = wave * 0.28;
      leftLegRef.current.rotation.x = -wave * 1.1;
      rightLegRef.current.rotation.x = -wave * 1.1;
      leftShinRef.current.rotation.x = wave * 1.05;
      rightShinRef.current.rotation.x = wave * 1.05;
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.set(-0.6, 0, 0.6);
        rightArmRef.current.rotation.set(-0.6, 0, -0.6);
      }
      if (barbellRef.current) {
        barbellRef.current.position.set(0, 1.48 - wave * 0.36, -0.08 + wave * 0.06);
      }
    } else if (animationKey === "hinge" && torsoRef.current && rootRef.current && leftLegRef.current && rightLegRef.current) {
      rootRef.current.position.y = -wave * 0.16;
      torsoRef.current.rotation.x = wave * 0.95;
      leftLegRef.current.rotation.x = -wave * 0.42;
      rightLegRef.current.rotation.x = -wave * 0.42;
      if (leftShinRef.current && rightShinRef.current) {
        leftShinRef.current.rotation.x = wave * 0.42;
        rightShinRef.current.rotation.x = wave * 0.42;
      }
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = -wave * 0.85;
        rightArmRef.current.rotation.x = -wave * 0.85;
      }
      if (barbellRef.current) {
        barbellRef.current.position.set(0, 0.68 - wave * 0.44, 0.25);
      }
    } else if (animationKey === "pull" && rootRef.current && leftArmRef.current && rightArmRef.current && leftForearmRef.current && rightForearmRef.current) {
      rootRef.current.position.y = 0.28 + wave * 0.38;
      leftArmRef.current.rotation.set(-Math.PI * 0.9 + wave * 0.75, 0, 0.25);
      rightArmRef.current.rotation.set(-Math.PI * 0.9 + wave * 0.75, 0, -0.25);
      leftForearmRef.current.rotation.x = -wave * 1.1;
      rightForearmRef.current.rotation.x = -wave * 1.1;
    } else if (animationKey === "overhead" && leftArmRef.current && rightArmRef.current && leftForearmRef.current && rightForearmRef.current) {
      leftArmRef.current.rotation.set(-Math.PI * 0.65 - wave * 0.35, 0, 0.22);
      rightArmRef.current.rotation.set(-Math.PI * 0.65 - wave * 0.35, 0, -0.22);
      leftForearmRef.current.rotation.x = -(1 - wave) * 0.95;
      rightForearmRef.current.rotation.x = -(1 - wave) * 0.95;
    } else if (animationKey === "curl" && leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.x = -wave * 1.75;
      rightForearmRef.current.rotation.x = -wave * 1.75;
    } else if (animationKey === "plank" && rootRef.current && leftArmRef.current && rightArmRef.current) {
      // Realistic pushup / plank pose matching reference image
      rootRef.current.rotation.x = Math.PI / 2.15;
      rootRef.current.position.set(0, 0.36 + wave * 0.14, -0.45);
      leftArmRef.current.rotation.set(-Math.PI / 2.1, 0, 0.1);
      rightArmRef.current.rotation.set(-Math.PI / 2.1, 0, -0.1);
    }
  });

  const getMuscleColors = (muscle: string) => {
    const isTarget = targetMuscle === muscle || targetMuscle === "full_body";
    const isSecondary = secondaryMuscles.includes(muscle);
    if (isTarget) {
      return {
        color: "#B6F536",
        emissive: "#B6F536",
        emissiveIntensity: pulse,
      };
    }
    if (isSecondary) {
      return {
        color: "#36D9F5",
        emissive: "#36D9F5",
        emissiveIntensity: 0.48,
      };
    }
    // Realistic anatomical striated muscle tone
    return {
      color: "#9f363c",
      emissive: "#3a0d11",
      emissiveIntensity: 0.15,
    };
  };

  const MusclePart = ({
    muscle,
    position,
    rotation = [0, 0, 0],
    scale = [1, 1, 1],
    shape = "capsule",
    args,
  }: {
    muscle: string;
    position: [number, number, number];
    rotation?: [number, number, number];
    scale?: [number, number, number];
    shape?: "capsule" | "sphere" | "box";
    args: [number, number, number];
  }) => {
    const mat = getMuscleColors(muscle);
    return (
      <mesh
        position={position}
        rotation={rotation}
        scale={scale}
        castShadow
        receiveShadow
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
        {shape === "capsule" && <capsuleGeometry args={[args[0], args[1], 12, 20]} />}
        {shape === "sphere" && <sphereGeometry args={[args[0], 20, 20]} />}
        {shape === "box" && <boxGeometry args={args} />}
        <meshStandardMaterial
          color={mat.color}
          emissive={mat.emissive}
          emissiveIntensity={mat.emissiveIntensity}
          roughness={0.38}
          metalness={0.18}
        />
      </mesh>
    );
  };

  const showDumbbells = animationKey === "curl" || animationKey === "overhead";

  return (
    <group>
      {/* Gym Equipment Layer */}
      {animationKey === "press" && (
        <>
          <WeightBench />
          <group ref={barbellRef}>
            <BarbellMesh />
          </group>
        </>
      )}
      {animationKey === "squat" && (
        <>
          <SquatRack />
          <group ref={barbellRef}>
            <BarbellMesh />
          </group>
        </>
      )}
      {animationKey === "hinge" && (
        <group ref={barbellRef}>
          <BarbellMesh />
        </group>
      )}
      {animationKey === "pull" && <PullUpRig />}
      {animationKey === "plank" && <ExerciseMat />}

      {/* Sculpted Anatomical Human */}
      <group ref={rootRef}>
        <group ref={torsoRef} position={[0, 0.85, 0]}>
          {/* Skull / Head with Fascia Cap */}
          <mesh position={[0, 0.72, 0.02]} castShadow>
            <sphereGeometry args={[0.135, 24, 24]} />
            <meshStandardMaterial color="#9f363c" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.77, -0.01]} material={tendonMat}>
            <sphereGeometry args={[0.128, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
          </mesh>
          {/* Jaw / Neck */}
          <mesh position={[0, 0.56, 0.01]}>
            <cylinderGeometry args={[0.06, 0.075, 0.14, 16]} />
            <meshStandardMaterial color="#8d2c32" roughness={0.5} />
          </mesh>

          {/* Trapezius & Upper Back Fascia */}
          <mesh position={[0, 0.46, -0.04]} scale={[1.6, 0.65, 0.8]} material={tendonMat}>
            <sphereGeometry args={[0.14, 16, 16]} />
          </mesh>

          {/* Sculpted Left & Right Pectorals */}
          <MusclePart muscle="chest" position={[-0.11, 0.34, 0.095]} scale={[1.1, 0.82, 0.65]} shape="sphere" args={[0.11, 0, 0]} />
          <MusclePart muscle="chest" position={[0.11, 0.34, 0.095]} scale={[1.1, 0.82, 0.65]} shape="sphere" args={[0.11, 0, 0]} />

          {/* Latissimus Dorsi / Back */}
          <MusclePart muscle="back" position={[-0.11, 0.31, -0.085]} scale={[1.05, 1.35, 0.65]} shape="sphere" args={[0.11, 0, 0]} />
          <MusclePart muscle="back" position={[0.11, 0.31, -0.085]} scale={[1.05, 1.35, 0.65]} shape="sphere" args={[0.11, 0, 0]} />

          {/* Sculpted 6-Pack Rectus Abdominis & Linea Alba */}
          {[0.17, 0.07, -0.02].map((y, row) => (
            <React.Fragment key={row}>
              <MusclePart muscle="core" position={[-0.052, y, 0.095]} scale={[0.9, 0.65, 0.55]} shape="sphere" args={[0.058, 0, 0]} />
              <MusclePart muscle="core" position={[0.052, y, 0.095]} scale={[0.9, 0.65, 0.55]} shape="sphere" args={[0.058, 0, 0]} />
            </React.Fragment>
          ))}
          {/* Lumbar / Pelvis Tendon */}
          <mesh position={[0, -0.06, -0.06]} scale={[1.2, 0.7, 0.8]} material={tendonMat}>
            <sphereGeometry args={[0.13, 16, 16]} />
          </mesh>

          {/* Glutes */}
          <MusclePart muscle="glutes" position={[-0.095, -0.05, -0.09]} scale={[0.95, 1.05, 0.85]} shape="sphere" args={[0.11, 0, 0]} />
          <MusclePart muscle="glutes" position={[0.095, -0.05, -0.09]} scale={[0.95, 1.05, 0.85]} shape="sphere" args={[0.11, 0, 0]} />

          {/* Left Arm */}
          <group position={[-0.27, 0.42, 0]} ref={leftArmRef}>
            <MusclePart muscle="shoulders" position={[0, 0.02, 0]} scale={[1, 1.1, 1]} shape="sphere" args={[0.088, 0, 0]} />
            <MusclePart muscle="biceps" position={[0, -0.15, 0.025]} shape="capsule" args={[0.052, 0.17, 0]} />
            <MusclePart muscle="triceps" position={[0, -0.15, -0.032]} shape="capsule" args={[0.048, 0.16, 0]} />
            <group position={[0, -0.3, 0]} ref={leftForearmRef}>
              <mesh position={[0, 0, 0]} material={tendonMat}>
                <sphereGeometry args={[0.046, 12, 12]} />
              </mesh>
              <MusclePart muscle="forearms" position={[0, -0.15, 0]} shape="capsule" args={[0.042, 0.18, 0]} />
              <mesh position={[0, -0.31, 0]} material={tendonMat}>
                <sphereGeometry args={[0.04, 12, 12]} />
              </mesh>
              {showDumbbells && <DumbbellMesh position={[0, -0.32, 0.03]} />}
            </group>
          </group>

          {/* Right Arm */}
          <group position={[0.27, 0.42, 0]} ref={rightArmRef}>
            <MusclePart muscle="shoulders" position={[0, 0.02, 0]} scale={[1, 1.1, 1]} shape="sphere" args={[0.088, 0, 0]} />
            <MusclePart muscle="biceps" position={[0, -0.15, 0.025]} shape="capsule" args={[0.052, 0.17, 0]} />
            <MusclePart muscle="triceps" position={[0, -0.15, -0.032]} shape="capsule" args={[0.048, 0.16, 0]} />
            <group position={[0, -0.3, 0]} ref={rightForearmRef}>
              <mesh position={[0, 0, 0]} material={tendonMat}>
                <sphereGeometry args={[0.046, 12, 12]} />
              </mesh>
              <MusclePart muscle="forearms" position={[0, -0.15, 0]} shape="capsule" args={[0.042, 0.18, 0]} />
              <mesh position={[0, -0.31, 0]} material={tendonMat}>
                <sphereGeometry args={[0.04, 12, 12]} />
              </mesh>
              {showDumbbells && <DumbbellMesh position={[0, -0.32, 0.03]} />}
            </group>
          </group>
        </group>

        {/* Left Leg */}
        <group position={[-0.115, 0.78, 0]} ref={leftLegRef}>
          <MusclePart muscle="quadriceps" position={[0, -0.18, 0.03]} shape="capsule" args={[0.078, 0.24, 0]} />
          <MusclePart muscle="hamstrings" position={[0, -0.18, -0.035]} shape="capsule" args={[0.068, 0.23, 0]} />
          <group position={[0, -0.39, 0]} ref={leftShinRef}>
            <mesh position={[0, 0, 0]} material={tendonMat}>
              <sphereGeometry args={[0.06, 14, 14]} />
            </mesh>
            <MusclePart muscle="calves" position={[0, -0.18, -0.015]} shape="capsule" args={[0.055, 0.22, 0]} />
            <mesh position={[0, -0.37, 0.04]} scale={[0.8, 0.45, 1.5]} material={tendonMat}>
              <sphereGeometry args={[0.055, 12, 12]} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group position={[0.115, 0.78, 0]} ref={rightLegRef}>
          <MusclePart muscle="quadriceps" position={[0, -0.18, 0.03]} shape="capsule" args={[0.078, 0.24, 0]} />
          <MusclePart muscle="hamstrings" position={[0, -0.18, -0.035]} shape="capsule" args={[0.068, 0.23, 0]} />
          <group position={[0, -0.39, 0]} ref={rightShinRef}>
            <mesh position={[0, 0, 0]} material={tendonMat}>
              <sphereGeometry args={[0.06, 14, 14]} />
            </mesh>
            <MusclePart muscle="calves" position={[0, -0.18, -0.015]} shape="capsule" args={[0.055, 0.22, 0]} />
            <mesh position={[0, -0.37, 0.04]} scale={[0.8, 0.45, 1.5]} material={tendonMat}>
              <sphereGeometry args={[0.055, 12, 12]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

export function MuscleAnatomyViewer({
  targetMuscle,
  secondaryMuscles = [],
  animationKey = "default",
  exerciseName,
  equipmentName,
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
          : "relative flex flex-col rounded-2xl border border-[#263140] bg-gradient-to-b from-[#161c24] to-[#0B0F14] p-3"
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
      <div className={fullscreen ? "relative flex-1 min-h-0" : "relative h-[370px] w-full"}>
        <Canvas shadows camera={{ position: [0.35, 0.95, 3.4], fov: 44 }} dpr={[1, 2]}>
          <color attach="background" args={["#11161d"]} />
          <ambientLight intensity={0.55} />
          <directionalLight position={[4, 6, 4]} intensity={1.8} castShadow />
          <directionalLight position={[-4, 3, -3]} intensity={0.95} color="#36D9F5" />
          <pointLight position={[0, 2, 2.5]} intensity={0.9} color="#ffffff" />
          <CameraRig preset={preset} />
          <AnatomicalFigure
            targetMuscle={targetMuscle}
            secondaryMuscles={secondaryMuscles}
            animationKey={animationKey}
            playing={playing}
            speed={speed}
            onSelectMuscle={onSelectMuscle}
          />
          <ContactShadows position={[0, 0, 0]} opacity={0.55} scale={5} blur={2.2} far={3} />
          <OrbitControls target={[0, 0.75, 0]} enableDamping dampingFactor={0.08} />
        </Canvas>

        {/* Floating Muscle & Equipment Callout */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {exerciseName && (
            <div className="rounded-xl border border-[#263140] bg-[#0B0F14]/85 px-3 py-1.5 text-xs font-bold text-[#F4F7FB] backdrop-blur-md">
              {exerciseName}
              {equipmentName && (
                <span className="ml-2 font-normal text-[#94A3B8]">• {equipmentName}</span>
              )}
            </div>
          )}
          {targetMuscle && (
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-lg border border-[#B6F536]/50 bg-[#B6F536]/15 px-2.5 py-1 text-[11px] font-bold capitalize text-[#B6F536] backdrop-blur-md">
                Primary: {targetMuscle.replace("_", " ")}
              </span>
              {secondaryMuscles.length > 0 && (
                <span className="rounded-lg border border-[#36D9F5]/40 bg-[#36D9F5]/15 px-2.5 py-1 text-[11px] font-semibold capitalize text-[#36D9F5] backdrop-blur-md">
                  Secondary: {secondaryMuscles.join(", ")}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B6F536]" /> Trained Primary
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#36D9F5]" /> Secondary Support
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#9f363c]" /> Resting Anatomy
          </span>
        </div>
        <span>Click any muscle • Drag to rotate • Scroll to zoom</span>
      </div>
    </div>
  );
}
