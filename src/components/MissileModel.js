import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Suspense } from 'react';

// Loading fallback
const Loader = () => (
  <mesh>
    <boxGeometry args={[2, 0.4, 0.4]} />
    <meshBasicMaterial color="orange" />
  </mesh>
);

// 3D Model Component
const MissileGLTF = ({ modelPath, position, scale }) => {
  const { scene } = useGLTF(modelPath);
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group ref={meshRef} position={position} scale={scale}>
      <primitive object={scene.clone()} />
    </group>
  );
};

const MissileModel = ({ missileType, position }) => {
  const [hovered, setHovered] = useState(false);

  // Model paths (add your downloaded models here)
  const modelPaths = {
    brahmos: '/models/brahmos.glb',  // ← Your downloaded file
    agni5: '/models/agni5.glb'       // ← Add more models
  };

  return (
    <group
      position={position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <Suspense fallback={<Loader />}>
        {modelPaths[missileType] ? (
          <MissileGLTF
            modelPath={modelPaths[missileType]}
            position={[0, 0, 0]}
            scale={hovered ? 1.1 : 1} // Hover effect
          />
        ) : (
          <Loader />
        )}
      </Suspense>

      {/* Selection ring */}
      {hovered && (
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2, 0.1, 8, 32]} />
          <meshBasicMaterial color="#4ade80" transparent opacity={0.6} />
        </mesh>
      )}
    </group>
  );
};

// Preload for better performance
useGLTF.preload('/models/brahmos.glb');

export default MissileModel;
