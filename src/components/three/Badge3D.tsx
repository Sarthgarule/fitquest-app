"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function SpinningEmblem({ color }: { color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 1.1;
      meshRef.current.rotation.x = Math.sin(Date.now() * 0.001) * 0.15;
    }
  });
  return (
    <mesh ref={meshRef}>
      <octahedronGeometry args={[0.9, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.45}
        metalness={0.7}
        roughness={0.2}
      />
    </mesh>
  );
}

export function Badge3D({ rarity = "common", unlocked = true }: { rarity?: string; unlocked?: boolean }) {
  const color = !unlocked
    ? "#334155"
    : rarity === "legendary"
    ? "#B6F536"
    : rarity === "epic"
    ? "#A779FF"
    : rarity === "rare"
    ? "#36D9F5"
    : "#94A3B8";

  return (
    <div className="h-20 w-20 shrink-0">
      <Canvas camera={{ position: [0, 0, 2.6], fov: 42 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 3]} intensity={1.4} />
        <SpinningEmblem color={color} />
      </Canvas>
    </div>
  );
}
