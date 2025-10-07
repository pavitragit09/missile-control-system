import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Html } from '@react-three/drei';
import * as THREE from 'three';

const MissileSelector = ({ selectedMissile, onMissileSelect }) => {
  const groupRef = useRef();
  const { viewport, camera } = useThree();
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);

  const missiles = ['brahmos', 'agni5'];
  const currentIndex = missiles.indexOf(selectedMissile);

  const handlePointerDown = (event) => {
    setIsDragging(true);
    setStartX(event.clientX);
    event.stopPropagation();
  };

  const handlePointerMove = (event) => {
    if (!isDragging) return;
    const deltaX = event.clientX - startX;
    setCurrentX(deltaX);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const threshold = 50;
    if (Math.abs(currentX) > threshold) {
      const direction = currentX > 0 ? -1 : 1;
      const newIndex = Math.max(0, Math.min(missiles.length - 1, currentIndex + direction));
      onMissileSelect(missiles[newIndex]);
    }
    setCurrentX(0);
  };

  useEffect(() => {
    const handleGlobalPointerMove = (event) => handlePointerMove(event);
    const handleGlobalPointerUp = () => handlePointerUp();

    if (isDragging) {
      window.addEventListener('pointermove', handleGlobalPointerMove);
      window.addEventListener('pointerup', handleGlobalPointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerup', handleGlobalPointerUp);
    };
  }, [isDragging, currentX, startX, currentIndex]);

  return (
    <>
      <group ref={groupRef}>
        <mesh
          position={[0, -3, 0]}
          onPointerDown={handlePointerDown}
        >
          <planeGeometry args={[8, 1]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
        
        <Html position={[0, -3.5, 0]} center>
          <div className="missile-selector">
            <div className="selector-dots">
              {missiles.map((missile, index) => (
                <div 
                  key={missile}
                  className={`dot ${index === currentIndex ? 'active' : ''}`}
                  onClick={() => onMissileSelect(missile)}
                />
              ))}
            </div>
            <div className="missile-name">
              {selectedMissile.toUpperCase()}
            </div>
          </div>
        </Html>
      </group>
    </>
  );
};

export default MissileSelector;
