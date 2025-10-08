import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Suspense } from 'react';
import * as THREE from 'three';

// Loading fallback
const Loader = () => (
  <mesh>
    <boxGeometry args={[2, 0.4, 0.4]} />
    <meshBasicMaterial color="orange" />
  </mesh>
);

// Individual Missile Component
const MissileGLTF = ({ modelPath, position, scale, isActive }) => {
  const { scene } = useGLTF(modelPath);
  const meshRef = useRef();
  const { viewport } = useThree();

  useFrame((state) => {
    if (meshRef.current && isActive) {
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

// Missile Carousel Component
const MissileCarousel = ({ currentIndex, missiles, position }) => {
  const groupRef = useRef();
  const [targetX, setTargetX] = useState(0);

  useEffect(() => {
    setTargetX(-currentIndex * 8); // 8 units spacing between missiles
  }, [currentIndex]);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        targetX,
        0.1 // Smooth animation speed
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {missiles.map((missile, index) => (
        <group key={missile.type} position={[index * 8, 0, 0]}>
          <Suspense fallback={<Loader />}>
            <MissileGLTF
              modelPath={missile.modelPath}
              position={[0, 0, 0]}
              scale={currentIndex === index ? 1.2 : 1}
              isActive={currentIndex === index}
            />
          </Suspense>
          
          {/* Active missile indicator */}
          {currentIndex === index && (
            <mesh position={[0, -2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.5, 0.1, 8, 32]} />
              <meshBasicMaterial color="#4ade80" transparent opacity={0.8} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

const MissileModel = ({ missileType, position, onTrajectoryUpdate }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Missile configurations with physics data - ONLY BRAHMOS AND AGNI5
  const missiles = [
    {
      type: 'brahmos',
      name: 'BRAHMOS',
      modelPath: '/models/brahmos.glb',
      physics: {
        mass: 3000, // kg
        initialVelocity: 1028, // m/s (Mach 3)
        burnTime: 120, // seconds
        thrust: 50000, // N
        dragCoefficient: 0.3,
        maxRange: 650000 // meters
      }
    },
    {
      type: 'agni5',
      name: 'AGNI V',
      modelPath: '/models/agni5.glb',
      physics: {
        mass: 50000, // kg
        initialVelocity: 7000, // m/s (Mach 20+)
        burnTime: 300, // seconds
        thrust: 800000, // N
        dragCoefficient: 0.2,
        maxRange: 5500000 // meters
      }
    }
  ];

  // Find current missile by type
  useEffect(() => {
    const index = missiles.findIndex(m => m.type === missileType);
    if (index !== -1) {
      setCurrentIndex(index);
      // Send physics data to parent for trajectory calculations
      if (onTrajectoryUpdate) {
        onTrajectoryUpdate(missiles[index].physics);
      }
    }
  }, [missileType]);

  return (
    <>
      <MissileCarousel
        currentIndex={currentIndex}
        missiles={missiles}
        position={position}
      />
    </>
  );
};

// Preload only BRAHMOS and AGNI5 models
useGLTF.preload('/models/brahmos.glb');
useGLTF.preload('/models/agni5.glb');

export default MissileModel;
