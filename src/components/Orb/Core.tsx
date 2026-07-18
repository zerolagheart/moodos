import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Icosahedron } from '@react-three/drei';
import * as THREE from 'three';

interface CoreProps {
  /** 0-1 — drives pulse amplitude; will be wired to session "activity" in later stages */
  activity?: number;
}

/**
 * The AI Core mesh: a distorted icosahedron with an inner wireframe cage,
 * standing in for MoodOS's "presence". Distortion + rotation speed react
 * to `activity` so later stages can make the orb visibly "think" when
 * processing camera frames or generating assistant responses.
 */
export function Core({ activity = 0.3 }: CoreProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<any>(null);

  const wireframeGeometry = useMemo(() => new THREE.IcosahedronGeometry(1.55, 1), []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (0.15 + activity * 0.3);
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.15;
    }
    if (materialRef.current) {
      materialRef.current.distort = 0.35 + Math.sin(state.clock.elapsedTime * 1.5) * 0.08 + activity * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <Icosahedron args={[1.3, 4]}>
        <MeshDistortMaterial
          ref={materialRef}
          color="#38bdf8"
          emissive="#0ea5e9"
          emissiveIntensity={0.6}
          roughness={0.15}
          metalness={0.6}
          distort={0.4}
          speed={2}
        />
      </Icosahedron>

      {/* Outer wireframe cage suggests a HUD/scan shell around the core */}
      <lineSegments>
        <edgesGeometry args={[wireframeGeometry]} />
        <lineBasicMaterial color="#7dd3fc" transparent opacity={0.25} />
      </lineSegments>
    </group>
  );
}
