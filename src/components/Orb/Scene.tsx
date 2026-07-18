import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { Suspense } from 'react';
import { Core } from './Core';
import { Lights } from './Lights';

interface SceneProps {
  activity?: number;
  className?: string;
}

/**
 * Canvas boundary for the AI Core. Wrapped in Suspense so drei's
 * Environment (HDRI) load doesn't block first paint of the rest of the
 * Home page. OrbitControls is intentionally limited — this is an ambient
 * presence, not an object to be manipulated, so we disable zoom/pan and
 * only allow a gentle auto-rotate-resistant drag.
 */
export function Scene({ activity = 0.3, className }: SceneProps) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Lights />
          <Core activity={activity} />
          <Environment preset="night" />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.6}
            minPolarAngle={Math.PI / 2 - 0.5}
            maxPolarAngle={Math.PI / 2 + 0.5}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
