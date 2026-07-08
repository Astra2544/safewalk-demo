'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

const WAYPOINTS_FAST: Array<[number, number, number]> = [
  [-9, 0.05, 5],
  [-6, 0.05, 4],
  [-3, 0.05, 2.4],
  [-0.5, 0.05, 0.8],
  [2, 0.05, -0.6],
  [5, 0.05, -2.5],
  [8, 0.05, -4.6],
];

const WAYPOINTS_SAFE: Array<[number, number, number]> = [
  [-9, 0.05, 5.2],
  [-6.4, 0.05, 4.8],
  [-3.4, 0.05, 3.4],
  [-0.5, 0.05, 1.8],
  [2.4, 0.05, 0.4],
  [5.4, 0.05, -1.6],
  [8, 0.05, -4.6],
];

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    let frame = 0;
    const handler = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setY(window.scrollY));
    };
    handler();
    window.addEventListener('scroll', handler, { passive: true });
    return () => {
      window.removeEventListener('scroll', handler);
      cancelAnimationFrame(frame);
    };
  }, []);
  return y;
}

function CityBlocks() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 64;

  const matrices = useMemo(() => {
    const arr: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 22;
      const z = (Math.random() - 0.5) * 16;
      if (Math.abs(z - (-x * 0.5 + 1)) < 1.6 && Math.abs(x) < 9) continue;
      const w = 0.6 + Math.random() * 1.8;
      const d = 0.6 + Math.random() * 1.8;
      const h = 0.4 + Math.random() * 2.6;
      dummy.position.set(x, h / 2 - 0.05, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      arr.push(dummy.matrix.clone());
    }
    return arr;
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    matrices.forEach((m, i) => ref.current!.setMatrixAt(i, m));
    ref.current.count = matrices.length;
    ref.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color="#23253a"
        roughness={0.7}
        metalness={0.15}
        emissive="#0d0e1c"
      />
    </instancedMesh>
  );
}

function GroundGrid() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[60, 40]} />
        <meshStandardMaterial color="#161726" roughness={1} metalness={0} />
      </mesh>
      <gridHelper args={[60, 60, '#3a3d5a', '#26283a']} position={[0, -0.04, 0]} />
    </group>
  );
}

function RouteRibbon({
  waypoints,
  color,
  width = 0.22,
  yOffset = 0,
  drawProgress,
}: {
  waypoints: Array<[number, number, number]>;
  color: string;
  width?: number;
  yOffset?: number;
  drawProgress: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        waypoints.map(([x, y, z]) => new THREE.Vector3(x, y + yOffset, z)),
      ),
    [waypoints, yOffset],
  );

  const tubeGeom = useMemo(
    () => new THREE.TubeGeometry(curve, 220, width, 12, false),
    [curve, width],
  );

  const totalIndex = tubeGeom.index ? tubeGeom.index.count : 0;
  useEffect(() => {
    if (!tubeGeom.index) return;
    const visible = Math.floor(totalIndex * Math.max(0, Math.min(1, drawProgress)));
    tubeGeom.setDrawRange(0, visible);
  }, [drawProgress, tubeGeom, totalIndex]);

  return (
    <mesh ref={meshRef} geometry={tubeGeom}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.85}
        roughness={0.3}
        metalness={0.1}
        toneMapped={false}
      />
    </mesh>
  );
}

function RouteHalo({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const s = 1 + Math.sin(t * 1.6) * 0.18;
    ref.current.scale.setScalar(s);
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.55, 24, 24]} />
      <meshBasicMaterial color={color} transparent opacity={0.35} toneMapped={false} />
    </mesh>
  );
}

function Markers() {
  const startA: [number, number, number] = [-9, 0.05, 5];
  const endB: [number, number, number] = [8, 0.05, -4.6];
  const crime: Array<[number, number, number]> = [
    [-1.5, 0.05, 0.6],
    [2.5, 0.05, -1.2],
    [5.5, 0.05, -2.8],
  ];
  const police: Array<[number, number, number]> = [
    [-4, 0.05, 4.2],
    [4.5, 0.05, -1.0],
  ];
  return (
    <group>
      <mesh position={startA}>
        <cylinderGeometry args={[0.34, 0.34, 0.08, 28]} />
        <meshStandardMaterial color="#f6efde" emissive="#f6efde" emissiveIntensity={0.6} toneMapped={false} />
      </mesh>
      <RouteHalo position={[startA[0], 0.45, startA[2]]} color="#f6efde" />
      <mesh position={endB}>
        <cylinderGeometry args={[0.36, 0.36, 0.08, 28]} />
        <meshStandardMaterial color="#7cd4a1" emissive="#7cd4a1" emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
      <RouteHalo position={[endB[0], 0.45, endB[2]]} color="#7cd4a1" />
      {crime.map((p, i) => (
        <group key={`c-${i}`}>
          <mesh position={p}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshBasicMaterial color="#e26050" toneMapped={false} />
          </mesh>
          <mesh position={[p[0], 0.15, p[2]]}>
            <ringGeometry args={[0.32, 0.55, 32]} />
            <meshBasicMaterial color="#e26050" transparent opacity={0.18} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {police.map((p, i) => (
        <mesh key={`p-${i}`} position={p} rotation={[Math.PI / 2, 0, Math.PI / 4]}>
          <ringGeometry args={[0.22, 0.34, 4]} />
          <meshBasicMaterial color="#dba26a" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function CameraDolly({ scrollY }: { scrollY: number }) {
  const { camera, size } = useThree();
  useFrame(() => {
    const max = Math.max(1, size.height * 1.4);
    const t = Math.min(1, scrollY / max);
    camera.position.set(
      THREE.MathUtils.lerp(0, 2, t),
      THREE.MathUtils.lerp(7.5, 4.2, t),
      THREE.MathUtils.lerp(13, 8.5, t),
    );
    camera.lookAt(THREE.MathUtils.lerp(-1, 1.5, t), 0, THREE.MathUtils.lerp(0, -1.5, t));
  });
  return null;
}

function DrawDriver({ onProgress }: { onProgress: (fast: number, safe: number) => void }) {
  const start = useRef<number | null>(null);
  useFrame((state) => {
    if (start.current === null) start.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - start.current;
    const fast = Math.min(1, t / 2.4);
    const safe = Math.min(1, Math.max(0, (t - 1.2) / 2.4));
    onProgress(fast, safe);
  });
  return null;
}

export function HeroScene() {
  const scrollY = useScrollY();
  const [draw, setDraw] = useState({ fast: 0, safe: 0 });
  return (
    <Canvas
      style={{ position: 'absolute', inset: 0 }}
      camera={{ position: [0, 7.5, 13], fov: 42 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <fog attach="fog" args={['#181a2c', 18, 38]} />
      <ambientLight intensity={0.32} color="#7c8298" />
      <directionalLight position={[6, 12, 8]} intensity={0.85} color="#e8c990" />
      <pointLight position={[-9, 3, 5]} intensity={0.7} color="#f6efde" distance={14} decay={1.4} />
      <pointLight position={[8, 3, -4.6]} intensity={0.9} color="#7cd4a1" distance={14} decay={1.4} />

      <CameraDolly scrollY={scrollY} />
      <DrawDriver onProgress={(fast, safe) => setDraw({ fast, safe })} />

      <GroundGrid />
      <CityBlocks />
      <RouteRibbon waypoints={WAYPOINTS_FAST} color="#dba26a" width={0.16} yOffset={0.04} drawProgress={draw.fast} />
      <RouteRibbon waypoints={WAYPOINTS_SAFE} color="#7cd4a1" width={0.22} yOffset={0.12} drawProgress={draw.safe} />
      <Markers />
    </Canvas>
  );
}
