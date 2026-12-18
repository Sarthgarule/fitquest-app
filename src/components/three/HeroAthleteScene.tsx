"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, OrbitControls, Sparkles, Torus } from "@react-three/drei";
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

function RealisticHeroAthlete({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const raw = (Math.sin(t * 1.6) + 1) * 0.5;
    const curl = raw * raw * (3 - 2 * raw);

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.04 - 0.12;
      groupRef.current.rotation.y = Math.sin(t * 0.35) * 0.25 + state.pointer.x * 0.35;
      groupRef.current.rotation.x = state.pointer.y * 0.08;
    }
    if (leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.x = -0.35 - curl * 1.35;
      rightForearmRef.current.rotation.x = -0.35 - curl * 1.35;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.4;
      ring1Ref.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.3;
      ring2Ref.current.rotation.y = Math.cos(t * 0.4) * 0.22;
    }
  });

  const muscleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#9f363c",
        emissive: "#2c090c",
        emissiveIntensity: 0.2,
        roughness: 0.38,
        metalness: 0.18,
      }),
    []
  );

  const tendonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e2e8f0",
        roughness: 0.45,
        metalness: 0.08,
      }),
    []
  );

  const limeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#B6F536",
        emissive: "#B6F536",
        emissiveIntensity: 0.65,
        metalness: 0.35,
        roughness: 0.2,
      }),
    []
  );

  const chromeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#cbd5e1",
        metalness: 0.9,
        roughness: 0.18,
      }),
    []
  );

  const plateMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1e293b",
        metalness: 0.5,
        roughness: 0.45,
      }),
    []
  );

  return (
    <group>
      <group ref={groupRef}>
        {/* Head & Fascia */}
        <mesh position={[0, 1.56, 0]} material={muscleMat}>
          <sphereGeometry args={[0.145, 24, 24]} />
        </mesh>
        <mesh position={[0, 1.61, -0.01]} material={tendonMat}>
          <sphereGeometry args={[0.138, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
        </mesh>
        <mesh position={[0, 1.38, 0]} material={muscleMat}>
          <cylinderGeometry args={[0.06, 0.075, 0.15, 16]} />
        </mesh>

        {/* Pectorals (Glowing Primary) */}
        <mesh position={[-0.11, 1.16, 0.095]} scale={[1.1, 0.82, 0.65]} material={limeMat}>
          <sphereGeometry args={[0.11, 20, 20]} />
        </mesh>
        <mesh position={[0.11, 1.16, 0.095]} scale={[1.1, 0.82, 0.65]} material={limeMat}>
          <sphereGeometry args={[0.11, 20, 20]} />
        </mesh>

        {/* Back & Trapezius */}
        <mesh position={[0, 1.28, -0.04]} scale={[1.6, 0.65, 0.8]} material={tendonMat}>
          <sphereGeometry args={[0.14, 16, 16]} />
        </mesh>
        <mesh position={[-0.11, 1.12, -0.085]} scale={[1.05, 1.35, 0.65]} material={muscleMat}>
          <sphereGeometry args={[0.11, 16, 16]} />
        </mesh>
        <mesh position={[0.11, 1.12, -0.085]} scale={[1.05, 1.35, 0.65]} material={muscleMat}>
          <sphereGeometry args={[0.11, 16, 16]} />
        </mesh>

        {/* 6-Pack Abs */}
        {[0.98, 0.88, 0.78].map((y, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[-0.052, y, 0.095]} scale={[0.9, 0.65, 0.55]} material={muscleMat}>
              <sphereGeometry args={[0.058, 16, 16]} />
            </mesh>
            <mesh position={[0.052, y, 0.095]} scale={[0.9, 0.65, 0.55]} material={muscleMat}>
              <sphereGeometry args={[0.058, 16, 16]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Glutes */}
        <mesh position={[-0.095, 0.76, -0.09]} scale={[0.95, 1.05, 0.85]} material={muscleMat}>
          <sphereGeometry args={[0.11, 16, 16]} />
        </mesh>
        <mesh position={[0.095, 0.76, -0.09]} scale={[0.95, 1.05, 0.85]} material={muscleMat}>
          <sphereGeometry args={[0.11, 16, 16]} />
        </mesh>

        {/* Left Arm + Dumbbell */}
        <group position={[-0.27, 1.24, 0]} ref={leftArmRef} rotation={[0, 0, 0.14]}>
          <mesh position={[0, 0.02, 0]} scale={[1, 1.1, 1]} material={muscleMat}>
            <sphereGeometry args={[0.09, 18, 18]} />
          </mesh>
          <mesh position={[0, -0.15, 0.025]} material={limeMat}>
            <capsuleGeometry args={[0.054, 0.17, 10, 18]} />
          </mesh>
          <mesh position={[0, -0.15, -0.032]} material={muscleMat}>
            <capsuleGeometry args={[0.048, 0.16, 10, 18]} />
          </mesh>
          <group position={[0, -0.3, 0]} ref={leftForearmRef}>
            <mesh material={tendonMat}>
              <sphereGeometry args={[0.046, 12, 12]} />
            </mesh>
            <mesh position={[0, -0.15, 0]} material={muscleMat}>
              <capsuleGeometry args={[0.042, 0.18, 10, 18]} />
            </mesh>
            <group position={[0, -0.31, 0.03]} rotation={[0, 0, Math.PI / 2]}>
              <mesh material={chromeMat}>
                <cylinderGeometry args={[0.018, 0.018, 0.24, 12]} />
              </mesh>
              <mesh position={[0, -0.095, 0]} material={plateMat}>
                <cylinderGeometry args={[0.068, 0.068, 0.055, 6]} />
              </mesh>
              <mesh position={[0, 0.095, 0]} material={plateMat}>
                <cylinderGeometry args={[0.068, 0.068, 0.055, 6]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Right Arm + Dumbbell */}
        <group position={[0.27, 1.24, 0]} ref={rightArmRef} rotation={[0, 0, -0.14]}>
          <mesh position={[0, 0.02, 0]} scale={[1, 1.1, 1]} material={muscleMat}>
            <sphereGeometry args={[0.09, 18, 18]} />
          </mesh>
          <mesh position={[0, -0.15, 0.025]} material={limeMat}>
            <capsuleGeometry args={[0.054, 0.17, 10, 18]} />
          </mesh>
          <mesh position={[0, -0.15, -0.032]} material={muscleMat}>
            <capsuleGeometry args={[0.048, 0.16, 10, 18]} />
          </mesh>
          <group position={[0, -0.3, 0]} ref={rightForearmRef}>
            <mesh material={tendonMat}>
              <sphereGeometry args={[0.046, 12, 12]} />
            </mesh>
            <mesh position={[0, -0.15, 0]} material={muscleMat}>
              <capsuleGeometry args={[0.042, 0.18, 10, 18]} />
            </mesh>
            <group position={[0, -0.31, 0.03]} rotation={[0, 0, Math.PI / 2]}>
              <mesh material={chromeMat}>
                <cylinderGeometry args={[0.018, 0.018, 0.24, 12]} />
              </mesh>
              <mesh position={[0, -0.095, 0]} material={plateMat}>
                <cylinderGeometry args={[0.068, 0.068, 0.055, 6]} />
              </mesh>
              <mesh position={[0, 0.095, 0]} material={plateMat}>
                <cylinderGeometry args={[0.068, 0.068, 0.055, 6]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Left & Right Legs */}
        {[-0.115, 0.115].map((x, idx) => (
          <group key={idx} position={[x, 0.72, 0]}>
            <mesh position={[0, -0.18, 0.02]} material={muscleMat}>
              <capsuleGeometry args={[0.078, 0.24, 10, 18]} />
            </mesh>
            <mesh position={[0, -0.39, 0]} material={tendonMat}>
              <sphereGeometry args={[0.06, 12, 12]} />
            </mesh>
            <mesh position={[0, -0.57, -0.015]} material={muscleMat}>
              <capsuleGeometry args={[0.055, 0.22, 10, 18]} />
            </mesh>
            <mesh position={[0, -0.76, 0.04]} scale={[0.8, 0.45, 1.5]} material={tendonMat}>
              <sphereGeometry args={[0.055, 12, 12]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Holographic Progress Rings */}
      <Torus ref={ring1Ref} args={[1.3, 0.022, 16, 80]} position={[0, -0.18, 0]}>
        <meshStandardMaterial color="#B6F536" emissive="#B6F536" emissiveIntensity={0.8} />
      </Torus>
      <Torus ref={ring2Ref} args={[1.65, 0.014, 16, 80]} position={[0, 0.75, 0]} rotation={[0.4, 0.3, 0]}>
        <meshStandardMaterial color="#36D9F5" emissive="#36D9F5" emissiveIntensity={0.7} />
      </Torus>
      <Float speed={2} rotationIntensity={0.4} floatIntensity={0.4}>
        <mesh position={[-1.35, 1.35, -0.4]}>
          <octahedronGeometry args={[0.13]} />
          <meshStandardMaterial color="#A779FF" emissive="#A779FF" emissiveIntensity={0.9} wireframe />
        </mesh>
      </Float>
      <Float speed={2.5} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh position={[1.4, 1.1, -0.3]}>
          <icosahedronGeometry args={[0.11]} />
          <meshStandardMaterial color="#36D9F5" emissive="#36D9F5" emissiveIntensity={0.9} wireframe />
        </mesh>
      </Float>

      {!reducedMotion && (
        <Sparkles count={40} scale={4.2} size={2} speed={0.4} color="#B6F536" />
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
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-[#263140] bg-gradient-to-b from-[#151B23]/95 to-[#0B0F14] shadow-2xl md:h-[500px]">
      <Canvas shadows camera={{ position: [0.3, 1.0, 3.6], fov: 44 }} dpr={[1, 2]}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 5]} intensity={1.7} color="#ffffff" castShadow />
        <pointLight position={[-3, 2, 2]} intensity={1.4} color="#36D9F5" />
        <pointLight position={[3, -1, 2]} intensity={1.3} color="#B6F536" />
        <RealisticHeroAthlete reducedMotion={reducedMotion} />
        <ContactShadows position={[0, -0.2, 0]} opacity={0.5} scale={5} blur={2} />
        <OrbitControls
          target={[0, 0.75, 0]}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#94A3B8]">
        <span className="rounded-full border border-[#263140] bg-[#0B0F14]/80 px-3 py-1 backdrop-blur-md">
          Interactive 3D Anatomy • Drag to Rotate
        </span>
        <span className="rounded-full border border-[#B6F536]/40 bg-[#B6F536]/10 px-3 py-1 font-medium text-[#B6F536]">
          WebGL Live
        </span>
      </div>
    </div>
  );
}
