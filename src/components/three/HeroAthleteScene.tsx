"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, Line, OrbitControls, Sparkles, Torus } from "@react-three/drei";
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

function SculptedHeroAthlete({ reducedMotion }: { reducedMotion: boolean }) {
  const athleteRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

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

  const activeMuscleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ff5722",
        emissive: "#ff3b1f",
        emissiveIntensity: 0.9,
        roughness: 0.25,
        metalness: 0.18,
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
        color: "#181f2a",
        metalness: 0.45,
        roughness: 0.48,
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!reducedMotion) {
      if (athleteRef.current) {
        athleteRef.current.rotation.y =
          Math.sin(t * 0.42) * 0.24 + state.pointer.x * 0.35;
        athleteRef.current.position.y = -0.35 + Math.sin(t * 1.4) * 0.025;
      }
      const curlWave = (Math.sin(t * 1.8) + 1) * 0.5;
      activeMuscleMat.emissiveIntensity = 0.72 + curlWave * 0.52;

      if (leftForearmRef.current && rightForearmRef.current) {
        leftForearmRef.current.rotation.x = -0.25 - curlWave * 1.5;
        rightForearmRef.current.rotation.x = -0.25 - (1 - curlWave) * 1.5;
      }
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.z = 0.14 + Math.sin(t * 1.8) * 0.03;
        rightArmRef.current.rotation.z = -0.14 - Math.sin(t * 1.8) * 0.03;
      }
      if (ring1Ref.current) {
        ring1Ref.current.rotation.z = t * 0.35;
        ring1Ref.current.rotation.x = Math.PI / 2.2 + Math.sin(t * 0.5) * 0.08;
      }
      if (ring2Ref.current) {
        ring2Ref.current.rotation.z = -t * 0.28;
        ring2Ref.current.rotation.y = t * 0.2;
      }
    }
  });

  return (
    <group>
      <group ref={athleteRef} position={[0, -0.35, 0]}>
        {/* Sculpted Head & Neck */}
        <mesh position={[0, 1.58, 0.02]} scale={[0.92, 1.12, 1]} material={skinMat} castShadow>
          <sphereGeometry args={[0.115, 24, 24]} />
        </mesh>
        <mesh position={[0, 1.44, 0]} material={skinMat} castShadow>
          <cylinderGeometry args={[0.056, 0.068, 0.11, 16]} />
        </mesh>

        {/* Torso */}
        <mesh position={[0, 1.14, 0]} scale={[1.12, 1.2, 0.78]} material={skinMat} castShadow>
          <capsuleGeometry args={[0.15, 0.26, 14, 24]} />
        </mesh>

        {/* Neon Posture Alignment Lasers */}
        <Line
          points={[
            [-0.17, 0.92, 0.02],
            [-0.18, 1.32, 0.01],
          ]}
          color="#36D9F5"
          lineWidth={1.6}
          transparent
          opacity={0.8}
        />
        <Line
          points={[
            [0.17, 0.92, 0.02],
            [0.18, 1.32, 0.01],
          ]}
          color="#B6F536"
          lineWidth={1.6}
          transparent
          opacity={0.8}
        />

        {/* Pectorals (subtle secondary warm glow) */}
        <mesh position={[-0.092, 1.26, 0.096]} scale={[1.2, 0.86, 0.66]} material={skinMat} castShadow>
          <sphereGeometry args={[0.092, 20, 20]} />
        </mesh>
        <mesh position={[0.092, 1.26, 0.096]} scale={[1.2, 0.86, 0.66]} material={skinMat} castShadow>
          <sphereGeometry args={[0.092, 20, 20]} />
        </mesh>

        {/* Abs */}
        {[0.98, 1.06, 1.14].map((y, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[-0.044, y, 0.112]} scale={[0.92, 0.7, 0.52]} material={skinMat}>
              <sphereGeometry args={[0.05, 16, 16]} />
            </mesh>
            <mesh position={[0.044, y, 0.112]} scale={[0.92, 0.7, 0.52]} material={skinMat}>
              <sphereGeometry args={[0.05, 16, 16]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Compression Shorts & Lime Waistband */}
        <mesh position={[0, 0.8, 0]} scale={[1.15, 0.88, 0.86]} material={shortsMat} castShadow>
          <sphereGeometry args={[0.165, 22, 22]} />
        </mesh>
        <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.162, 0.011, 10, 32]} />
          <meshStandardMaterial color="#B6F536" emissive="#B6F536" emissiveIntensity={0.45} />
        </mesh>

        {/* Left Arm with Glowing Active Bicep + Dumbbell */}
        <group position={[-0.25, 1.31, 0]} ref={leftArmRef}>
          <mesh position={[0, 0.02, 0]} scale={[1.06, 1.14, 1]} material={skinMat} castShadow>
            <sphereGeometry args={[0.088, 18, 18]} />
          </mesh>
          <mesh position={[0, -0.14, 0.022]} material={activeMuscleMat} castShadow>
            <capsuleGeometry args={[0.056, 0.17, 12, 20]} />
          </mesh>
          <mesh position={[0, -0.14, -0.028]} material={skinMat} castShadow>
            <capsuleGeometry args={[0.05, 0.16, 12, 20]} />
          </mesh>
          <group position={[0, -0.29, 0]} ref={leftForearmRef}>
            <mesh material={skinMat}>
              <sphereGeometry args={[0.052, 14, 14]} />
            </mesh>
            <mesh position={[0, -0.14, 0]} material={skinMat} castShadow>
              <capsuleGeometry args={[0.045, 0.18, 12, 20]} />
            </mesh>
            <mesh position={[0, -0.3, 0.02]} scale={[0.85, 1.15, 0.55]} material={skinMat}>
              <sphereGeometry args={[0.048, 14, 14]} />
            </mesh>
            {/* Hex Dumbbell */}
            <group position={[0, -0.31, 0.03]} rotation={[0, 0, Math.PI / 2]}>
              <mesh material={chromeMat}>
                <cylinderGeometry args={[0.018, 0.018, 0.24, 12]} />
              </mesh>
              <mesh position={[0, -0.095, 0]} material={plateMat} castShadow>
                <cylinderGeometry args={[0.068, 0.068, 0.055, 6]} />
              </mesh>
              <mesh position={[0, 0.095, 0]} material={plateMat} castShadow>
                <cylinderGeometry args={[0.068, 0.068, 0.055, 6]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Right Arm with Glowing Active Bicep + Dumbbell */}
        <group position={[0.25, 1.31, 0]} ref={rightArmRef}>
          <mesh position={[0, 0.02, 0]} scale={[1.06, 1.14, 1]} material={skinMat} castShadow>
            <sphereGeometry args={[0.088, 18, 18]} />
          </mesh>
          <mesh position={[0, -0.14, 0.022]} material={activeMuscleMat} castShadow>
            <capsuleGeometry args={[0.056, 0.17, 12, 20]} />
          </mesh>
          <mesh position={[0, -0.14, -0.028]} material={skinMat} castShadow>
            <capsuleGeometry args={[0.05, 0.16, 12, 20]} />
          </mesh>
          <group position={[0, -0.29, 0]} ref={rightForearmRef}>
            <mesh material={skinMat}>
              <sphereGeometry args={[0.052, 14, 14]} />
            </mesh>
            <mesh position={[0, -0.14, 0]} material={skinMat} castShadow>
              <capsuleGeometry args={[0.045, 0.18, 12, 20]} />
            </mesh>
            <mesh position={[0, -0.3, 0.02]} scale={[0.85, 1.15, 0.55]} material={skinMat}>
              <sphereGeometry args={[0.048, 14, 14]} />
            </mesh>
            <group position={[0, -0.31, 0.03]} rotation={[0, 0, Math.PI / 2]}>
              <mesh material={chromeMat}>
                <cylinderGeometry args={[0.018, 0.018, 0.24, 12]} />
              </mesh>
              <mesh position={[0, -0.095, 0]} material={plateMat} castShadow>
                <cylinderGeometry args={[0.068, 0.068, 0.055, 6]} />
              </mesh>
              <mesh position={[0, 0.095, 0]} material={plateMat} castShadow>
                <cylinderGeometry args={[0.068, 0.068, 0.055, 6]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Left & Right Legs */}
        {[-0.105, 0.105].map((x, idx) => (
          <group key={idx} position={[x, 0.74, 0]}>
            <mesh position={[0, -0.06, 0]} scale={[1.02, 1.25, 0.95]} material={shortsMat} castShadow>
              <capsuleGeometry args={[0.095, 0.12, 12, 20]} />
            </mesh>
            <mesh position={[0, -0.2, 0.025]} material={skinMat} castShadow>
              <capsuleGeometry args={[0.078, 0.23, 12, 20]} />
            </mesh>
            <mesh position={[0, -0.39, 0]} material={skinMat}>
              <sphereGeometry args={[0.062, 14, 14]} />
            </mesh>
            <mesh position={[0, -0.57, -0.012]} material={skinMat} castShadow>
              <capsuleGeometry args={[0.056, 0.22, 12, 20]} />
            </mesh>
            <mesh position={[0, -0.76, 0.042]} scale={[0.82, 0.45, 1.55]} material={skinMat}>
              <sphereGeometry args={[0.055, 14, 14]} />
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
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-[#263140] bg-gradient-to-b from-[#151B23]/90 to-[#0B0F14]/95 shadow-2xl md:h-[500px]">
      <Canvas shadows camera={{ position: [0.4, 1.15, 3.85], fov: 42 }}>
        <ambientLight intensity={0.78} />
        <hemisphereLight args={["#f4f7fb", "#151B23", 0.5]} />
        <directionalLight position={[3, 5, 3.5]} intensity={1.7} color="#ffffff" castShadow />
        <pointLight position={[-3, 2, -2]} intensity={1.1} color="#A779FF" />
        <pointLight position={[2.5, 1.5, 2.5]} intensity={0.95} color="#36D9F5" />
        <SculptedHeroAthlete reducedMotion={reducedMotion} />
        <ContactShadows position={[0, -0.45, 0]} opacity={0.5} scale={6} blur={2.4} far={3} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.9}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl border border-[#263140]/80 bg-[#0B0F14]/75 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs text-[#F4F7FB]">
          <span className="h-2 w-2 rounded-full bg-[#B6F536] animate-pulse" />
          <span>Interactive 3D Anatomical Athlete • Drag to rotate</span>
        </div>
        <span className="text-xs font-semibold text-[#36D9F5]">WebGL 60 FPS</span>
      </div>
    </div>
  );
}
