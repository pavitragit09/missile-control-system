import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Stars } from '@react-three/drei';
import BlackHole from './BlackHole';
import MissileModel from './MissileModel';
import SpaceEnvironment from './SpaceEnvironment';

export default function Scene3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 45 }}
      style={{ background: 'transparent' }}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={<LoadingFallback />}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#00ff88" />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} />
        
        <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade />
        <SpaceEnvironment />
        <BlackHole position={[0, 2, 0]} />
        <MissileModel position={[0, -3, 0]} />
        
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          autoRotate={true}
          autoRotateSpeed={0.5}
          maxDistance={15}
          minDistance={3}
        />
        <Environment preset="night" />
      </Suspense>
    </Canvas>
  );
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#00ff88" wireframe />
    </mesh>
  );
}
