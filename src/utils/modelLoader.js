import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { Suspense } from 'react';
import * as THREE from 'three';
import { useModelLoader } from '../utils/modelLoader';

// Loading fallback
const Loader = () => {
  console.log('🔄 Loader component is showing');
  return (
    <mesh>
      <boxGeometry args={[2, 0.4, 0.4]} />
      <meshBasicMaterial color="orange" />
    </mesh>
  );
};

// Individual Missile Component using your ModelLoader
const MissileGLTF = ({ modelPath, position, scale, isActive, missileType }) => {
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const meshRef = useRef();
  const modelLoader = useModelLoader();

  // Load model using your advanced ModelLoader
  useEffect(() => {
    const loadModel = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log(`🚀 Loading ${missileType} from:`, modelPath);
        
        const loadedModel = await modelLoader.loadModel(modelPath, {
          scale: 0.01, // Scale down for better view
          autoCenter: true,
          enableShadows: true,
          enableAnimations: true
        });
        
        setModel(loadedModel);
        console.log(`✅ ${missileType} loaded successfully:`, loadedModel);
        
      } catch (err) {
        console.error(`❌ Failed to load ${missileType}:`, err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    loadModel();
  }, [modelPath, missileType, modelLoader]);

  // Animation frame
  useFrame((state) => {
    if (meshRef.current && model) {
      if (isActive) {
        // Active missile animations
        meshRef.current.rotation.y += 0.01;
        meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
        
        // Pulsing scale effect
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.05;
        meshRef.current.scale.setScalar(scale * pulse);
      } else {
        // Inactive missile - gentle rotation
        meshRef.current.rotation.y += 0.005;
        meshRef.current.scale.setScalar(scale);
      }
    }
  });

  if (loading) {
    return <Loader />;
  }

  if (error) {
    console.error(`Model loading error for ${missileType}:`, error);
    return (
      <group position={position}>
        <Loader />
        <Text
          position={[0, 2, 0]}
          fontSize={0.5}
          color="red"
          anchorX="center"
          anchorY="middle"
        >
          Error: {missileType}
        </Text>
      </group>
    );
  }

  if (!model) {
    return <Loader />;
  }

  return (
    <group ref={meshRef} position={position}>
      <primitive object={model} />
    </group>
  );
};

const MissileModel = ({ missileType, position = [0, 0, 0] }) => {
  const [currentMissileIndex, setCurrentMissileIndex] = useState(0);
  const carouselRef = useRef();
  const modelLoader = useModelLoader();

  // Missile configurations with your ModelLoader integration
  const missiles = [
    {
      type: 'brahmos',
      name: 'BRAHMOS',
      modelPath: '/models/brahmos.glb',
      physics: {
        mass: 3000,
        initialVelocity: 1028,
        burnTime: 120,
        thrust: 50000,
        dragCoefficient: 0.3,
        maxRange: 650000,
        type: 'cruise'
      }
    },
    {
      type: 'agni5',
      name: 'AGNI V',
      modelPath: '/models/agni5.glb',
      physics: {
        mass: 50000,
        initialVelocity: 7000,
        burnTime: 300,
        thrust: 800000,
        dragCoefficient: 0.2,
        maxRange: 5500000,
        type: 'ballistic'
      }
    }
  ];

  // Preload models using your ModelLoader
  useEffect(() => {
    const preloadModels = async () => {
      console.log('🔄 Preloading missile models...');
      try {
        await modelLoader.preloadModels([
          '/models/brahmos.glb',
          '/models/agni5.glb'
        ], {
          scale: 0.01,
          autoCenter: true,
          enableShadows: true
        });
        console.log('✅ All missile models preloaded');
      } catch (error) {
        console.error('❌ Failed to preload models:', error);
      }
    };

    preloadModels();
  }, [modelLoader]);

  // Update current missile index when missileType changes
  useEffect(() => {
    const newIndex = missiles.findIndex(m => m.type === missileType);
    if (newIndex !== -1) {
      console.log('🎯 Switching to missile:', missileType, 'at index:', newIndex);
      setCurrentMissileIndex(newIndex);
    }
  }, [missileType]);

  // Smooth slide animation
  useFrame(() => {
    if (carouselRef.current) {
      const targetX = -currentMissileIndex * 20; // Increased spacing for better separation
      carouselRef.current.position.x = THREE.MathUtils.lerp(
        carouselRef.current.position.x,
        targetX,
        0.06 // Smooth animation speed
      );
    }
  });

  return (
    <group position={position}>
      {/* Carousel container with slide animation */}
      <group ref={carouselRef}>
        {missiles.map((missile, index) => (
          <group key={missile.type} position={[index * 20, 0, 0]}>
            <Suspense fallback={<Loader />}>
              <MissileGLTF
                modelPath={missile.modelPath}
                position={[0, 0, 0]}
                scale={currentMissileIndex === index ? 1.5 : 1.0} // Bigger difference for active missile
                isActive={currentMissileIndex === index}
                missileType={missile.type}
              />
            </Suspense>
            
            {/* Active missile indicators */}
            {currentMissileIndex === index && (
              <>
                {/* Primary glowing ring */}
                <mesh position={[0, -4, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[4, 0.15, 8, 32]} />
                  <meshBasicMaterial color="#4ade80" transparent opacity={0.9} />
                </mesh>
                
                {/* Animated outer ring */}
                <mesh position={[0, -4, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[5.5, 0.08, 8, 32]} />
                  <meshBasicMaterial color="#22d3ee" transparent opacity={0.6} />
                </mesh>
                
                {/* 3D Missile name with glow effect */}
                <Text
                  position={[0, -7, 0]}
                  fontSize={1.5}
                  color="#4ade80"
                  anchorX="center"
                  anchorY="middle"
                  font="https://fonts.gstatic.com/s/raleway/v14/1Ptrg8zYS_SKggPNwJYtWqZPAA.woff"
                >
                  {missile.name}
                </Text>
                
                {/* Physics type indicator */}
                <Text
                  position={[0, -8.5, 0]}
                  fontSize={0.8}
                  color="#feca57"
                  anchorX="center"
                  anchorY="middle"
                >
                  {missile.physics.type.toUpperCase()} MISSILE
                </Text>

                {/* Active missile stats */}
                <group position={[6, 0, 0]}>
                  <Text
                    position={[0, 0, 0]}
                    fontSize={0.6}
                    color="#ffffff"
                    anchorX="left"
                    anchorY="middle"
                  >
                    Range: {(missile.physics.maxRange / 1000).toFixed(0)} km
                  </Text>
                  <Text
                    position={[0, -1, 0]}
                    fontSize={0.6}
                    color="#ffffff"
                    anchorX="left"
                    anchorY="middle"
                  >
                    Speed: Mach {(missile.physics.initialVelocity / 343).toFixed(1)}
                  </Text>
                  <Text
                    position={[0, -2, 0]}
                    fontSize={0.6}
                    color="#ffffff"
                    anchorX="left"
                    anchorY="middle"
                  >
                    Mass: {(missile.physics.mass / 1000).toFixed(1)} tons
                  </Text>
                </group>
              </>
            )}

            {/* Inactive missile indicators */}
            {currentMissileIndex !== index && (
              <>
                <mesh position={[0, -4, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[3, 0.08, 8, 16]} />
                  <meshBasicMaterial color="#666666" transparent opacity={0.4} />
                </mesh>
                
                <Text
                  position={[0, -7, 0]}
                  fontSize={1}
                  color="#888888"
                  anchorX="center"
                  anchorY="middle"
                >
                  {missile.name}
                </Text>
              </>
            )}
          </group>
        ))}
      </group>
      
      {/* Loading status indicator */}
      <Text
        position={[0, 10, 0]}
        fontSize={0.8}
        color="#4ade80"
        anchorX="center"
        anchorY="middle"
      >
        Current: {missiles[currentMissileIndex]?.name} | Status: {missiles[currentMissileIndex]?.physics.type}
      </Text>
      
      {/* Model loading stats */}
      <Text
        position={[0, 8.5, 0]}
        fontSize={0.6}
        color="#22d3ee"
        anchorX="center"
        anchorY="middle"
      >
        Cache: {modelLoader.getLoadingStats().cached} models | 
        Memory: {modelLoader.getLoadingStats().memory.estimated}
      </Text>
    </group>
  );
};

export default MissileModel;
