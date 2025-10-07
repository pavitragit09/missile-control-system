import React from 'react';
import * as THREE from 'three';

const SpaceEnvironment = () => {
  // Create procedural star field
  const createStarField = () => {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const colors = [];
    
    for (let i = 0; i < 10000; i++) {
      // Random positions in sphere
      const radius = Math.random() * 2000 + 1000;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      
      vertices.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );
      
      // Random star colors (white to blue)
      const intensity = Math.random() * 0.5 + 0.5;
      colors.push(intensity, intensity, 1);
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    return geometry;
  };

  const starGeometry = createStarField();

  return (
    <>
      {/* Star field */}
      <points geometry={starGeometry}>
        <pointsMaterial
          size={2}
          sizeAttenuation={false}
          vertexColors={true}
          transparent
          opacity={0.8}
        />
      </points>
      
      {/* Space nebula background */}
      <mesh>
        <sphereGeometry args={[1500, 32, 32]} />
        <meshBasicMaterial
          color="#0a0a2e"
          side={THREE.BackSide}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Ambient space lighting */}
      <ambientLight intensity={0.2} color="#4c1d95" />
      <directionalLight 
        position={[100, 100, 100]} 
        intensity={0.5} 
        color="#ffffff" 
      />
    </>
  );
};

export default SpaceEnvironment;
