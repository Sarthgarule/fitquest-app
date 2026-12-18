"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Sparkles, Torus } from "@react-three/drei";
import * as THREE from "three";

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

function CyberAthlete({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.08 - 0.1;
      groupRef.current.rotation.y = Math.sin(t * 0.35) * 0.25 + state.pointer.x * 0.35;
      groupRef.current.rotation.x = state.pointer.y * 0.1;
    }
    if (leftArmRef.current && rightArmRef.current) {
      const curl = Math.sin(t * 1.8) * 0.35 + 0.35;
      leftArmRef.current.rotation.x = -curl;
      rightArmRef.current.rotation.x = -curl;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.4;
      ring1Ref.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.15;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.3;
      ring2Ref.current.rotation.y = Math.cos(t * 0.4) * 0.25;
    }
  });

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1a2433",
        metalness: 0.65,
        roughness: 0.25,
      }),
    []
  );

  const limeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#B6F536",
        emissive: "#B6F536",
        emissiveIntensity: 0.65,
        metalness: 0.4,
        roughness: 0.2,
      }),
    []
  );

  const cyanMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#36D9F5",
        emissive: "#36D9F5",
        emissiveIntensity: 0.5,
        metalness: 0.4,
        roughness: 0.2,
      }),
    []
  );

  return (
    <group>
      <group ref={groupRef}>
        {/* Head */}
        <mesh position={[0, 1.55, 0]} material={bodyMat}>
          <sphereGeometry args={[0.21, 24, 24]} />
        </mesh>
        {/* Visor */}
        <mesh position={[0, 1.56, 0.16]} material={cyanMat}>
          <boxGeometry args={[0.24, 0.06, 0.08]} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 1.3, 0]} material={bodyMat}>
          <cylinderGeometry args={[0.07, 0.09, 0.14, 16]} />
        </mesh>

        {/* Upper Torso / Chest */}
        <mesh position={[0, 0.96, 0]} material={bodyMat}>
          <boxGeometry args={[0.56, 0.46, 0.28]} />
        </mesh>
        {/* Glowing Core Arc */}
        <mesh position={[0, 0.98, 0.15]} material={limeMat}>
          <boxGeometry args={[0.38, 0.16, 0.03]} />
        </mesh>

        {/* Abs / Waist */}
        <mesh position={[0, 0.56, 0]} material={bodyMat}>
          <cylinderGeometry args={[0.2, 0.23, 0.36, 18]} />
        </mesh>

        {/* Hips */}
        <mesh position={[0, 0.32, 0]} material={bodyMat}>
          <boxGeometry args={[0.44, 0.18, 0.24]} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.38, 1.12, 0]} ref={leftArmRef}>
          <mesh position={[0, 0, 0]} material={cyanMat}>
            <sphereGeometry args={[0.1, 16, 16]} />
          </mesh>
          <mesh position={[0, -0.22, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.08, 0.07, 0.36, 16]} />
          </mesh>
          <mesh position={[0, -0.5, 0.08]} rotation={[0.4, 0, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.065, 0.055, 0.34, 16]} />
          </mesh>
          {/* Dumbbell */}
          <mesh position={[0, -0.66, 0.16]} rotation={[0, 0, Math.PI / 2]} material={limeMat}>
            <cylinderGeometry args={[0.045, 0.045, 0.24, 12]} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group position={[0.38, 1.12, 0]} ref={rightArmRef}>
          <mesh position={[0, 0, 0]} material={cyanMat}>
            <sphereGeometry args={[0.1, 16, 16]} />
          </mesh>
          <mesh position={[0, -0.22, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.08, 0.07, 0.36, 16]} />
          </mesh>
          <mesh position={[0, -0.5, 0.08]} rotation={[0.4, 0, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.065, 0.055, 0.34, 16]} />
          </mesh>
          {/* Dumbbell */}
          <mesh position={[0, -0.66, 0.16]} rotation={[0, 0, Math.PI / 2]} material={limeMat}>
            <cylinderGeometry args={[0.045, 0.045, 0.24, 12]} />
          </mesh>
        </group>

        {/* Left Leg */}
        <group position={[-0.14, 0.18, 0]}>
          <mesh position={[0, -0.24, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.105, 0.085, 0.44, 16]} />
          </mesh>
          <mesh position={[0, -0.66, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.075, 0.06, 0.42, 16]} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group position={[0.14, 0.18, 0]}>
          <mesh position={[0, -0.24, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.105, 0.085, 0.44, 16]} />
          </mesh>
          <mesh position={[0, -0.66, 0]} material={bodyMat}>
            <cylinderGeometry args={[0.075, 0.06, 0.42, 16]} />
          </mesh>
        </group>
      </group>

      {/* Holographic Progress Rings */}
      <Torus ref={ring1Ref} args={[1.35, 0.025, 16, 80]} position={[0, -0.75, 0]}>
        <meshStandardMaterial color="#B6F536" emissive="#B6F536" emissiveIntensity={0.8} />
      </Torus>
      <Torus ref={ring2Ref} args={[1.65, 0.015, 16, 80]} position={[0, 0.5, 0]} rotation={[0.4, 0.3, 0]}>
        <meshStandardMaterial color="#36D9F5" emissive="#36D9F5" emissiveIntensity={0.7} />
      </Torus>
      <Float speed={2} rotationIntensity={0.4} floatIntensity={0.4}>
        <mesh position={[-1.4, 1.1, -0.4]}>
          <octahedronGeometry args={[0.14]} />
          <meshStandardMaterial color="#A779FF" emissive="#A779FF" emissiveIntensity={0.9} wireframe />
        </mesh>
      </Float>
      <Float speed={2.5} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh position={[1.45, 0.9, -0.3]}>
          <icosahedronGeometry args={[0.12]} />
          <meshStandardMaterial color="#36D9F5" emissive="#36D9F5" emissiveIntensity={0.9} wireframe />
        </mesh>
      </Float>

      {!reducedMotion && (
        <Sparkles count={45} scale={4.2} size={2} speed={0.4} color="#B6F536" />
      )}
    </group>
  );
}

export function HeroAthleteScene({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(hasWebGL());
  }, []);

  if (!webglOk) {
    return (
      <div className="relative flex h-[420px] w-full items-center justify-center rounded-3xl border border-[#263140] bg-[#151B23]/80 p-6 text-center">
        <div className="space-y-3">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#B6F536] bg-[#B6F536]/10 text-2xl font-bold text-[#B6F536]">
            92
          </div>
          <p className="text-sm text-[#94A3B8]">
            Lightweight 2D mode active (WebGL unavailable on this device).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-[#263140] bg-gradient-to-b from-[#151B23]/90 to-[#0B0F14]/95 shadow-2xl md:h-[500px]">
      <Canvas camera={{ position: [0, 0.7, 3.7], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 5]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-3, 2, 2]} intensity={1.8} color="#36D9F5" />
        <pointLight position={[3, -1, 2]} intensity={1.6} color="#B6F536" />
        <CyberAthlete reducedMotion={reducedMotion} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#94A3B8]">
        <span className="rounded-full border border-[#263140] bg-[#0B0F14]/80 px-3 py-1 backdrop-blur-md">
          Interactive 3D Athlete • Drag to Rotate
        </span>
        <span className="rounded-full border border-[#B6F536]/40 bg-[#B6F536]/10 px-3 py-1 font-medium text-[#B6F536]">
          WebGL Live
        </span>
      </div>
    </div>
  );
}
