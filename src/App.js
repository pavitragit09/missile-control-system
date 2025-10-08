import React, { useState } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars, Line } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import MissileModel from './components/MissileModel';
import VoiceCommandPanel from './components/VoiceCommandPanel';
import './styles/App.css';

// Earth Component
function EarthModel() {
  const earth = useLoader(GLTFLoader, '/models/earth.glb');
  return (
    <primitive 
      object={earth.scene} 
      scale={[2, 2, 2]} 
      position={[0, 0, -50]}
      rotation={[0, 0, 0]}
    />
  );
}

// Physics-based Trajectory Component
function TrajectoryPath({ missileType, showTrajectory, launchPosition, targetPosition }) {
  if (!showTrajectory) return null;

  // Physics data for missiles
  const physicsData = {
    brahmos: {
      mass: 3000,
      initialVelocity: 1028,
      burnTime: 120,
      thrust: 50000,
      dragCoefficient: 0.3,
      maxRange: 650000
    },
    agni5: {
      mass: 50000,
      initialVelocity: 7000,
      burnTime: 300,
      thrust: 800000,
      dragCoefficient: 0.2,
      maxRange: 5500000
    }
  };

  const physics = physicsData[missileType];
  if (!physics) return null;

  // Calculate trajectory points
  const calculateTrajectory = () => {
    const points = [];
    const deltaTime = 1;
    const maxSteps = 200;
    const GRAVITY = 9.81;

    let posX = launchPosition[0];
    let posY = launchPosition[1];
    let posZ = launchPosition[2];
    
    const distance = Math.sqrt(
      Math.pow(targetPosition[0] - launchPosition[0], 2) + 
      Math.pow(targetPosition[2] - launchPosition[2], 2)
    );
    const angle = Math.atan2(targetPosition[1] - launchPosition[1] + 10, distance);
    
    let velocityX = physics.initialVelocity * Math.cos(angle) * 0.01;
    let velocityY = physics.initialVelocity * Math.sin(angle) * 0.01;
    let velocityZ = 0;

    for (let step = 0; step < maxSteps; step++) {
      points.push([posX, posY, posZ]);

      velocityY -= GRAVITY * deltaTime * 0.01;

      const speed = Math.sqrt(velocityX * velocityX + velocityY * velocityY + velocityZ * velocityZ);
      const dragFactor = 1 - (physics.dragCoefficient * 0.001);
      velocityX *= dragFactor;
      velocityY *= dragFactor;
      velocityZ *= dragFactor;

      posX += velocityX * deltaTime;
      posY += velocityY * deltaTime;
      posZ += velocityZ * deltaTime;

      if (posY < 0 || step > 100) break;
    }

    return points;
  };

  const trajectoryPoints = calculateTrajectory();

  return (
    <group>
      {trajectoryPoints.length > 1 && (
        <Line
          points={trajectoryPoints}
          color="#ff6b6b"
          lineWidth={3}
        />
      )}
      
      {trajectoryPoints.length > 0 && (
        <mesh position={trajectoryPoints[trajectoryPoints.length - 1]}>
          <sphereGeometry args={[0.3]} />
          <meshBasicMaterial color="#ff0000" />
        </mesh>
      )}
    </group>
  );
}

// PROFESSIONAL Missile Selector Component (OUTSIDE Canvas)
const MissileSelector = ({ selectedMissile, onMissileSelect }) => {
  const handleMissileChange = (missileType) => {
    console.log('Switching to:', missileType);
    onMissileSelect(missileType);
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '30px',
      left: '30px',
      background: 'rgba(15, 23, 42, 0.95)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(148, 163, 184, 0.2)',
      borderRadius: '8px',
      padding: '24px',
      fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
      zIndex: 1000,
      width: '280px',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
    }}>
      {/* Header */}
      <div style={{ 
        marginBottom: '20px',
        paddingBottom: '12px',
        borderBottom: '1px solid rgba(148, 163, 184, 0.1)'
      }}>
        <h3 style={{ 
          margin: '0', 
          color: '#F8FAFC', 
          fontSize: '16px',
          fontWeight: '600',
          letterSpacing: '0.025em'
        }}>
          MISSILE SELECTION
        </h3>
      </div>
      
      {/* Missile Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
        <button 
          onClick={() => handleMissileChange('brahmos')}
          style={{
            background: selectedMissile === 'brahmos' 
              ? 'linear-gradient(135deg, #059669 0%, #065F46 100%)' 
              : 'rgba(51, 65, 85, 0.8)',
            border: selectedMissile === 'brahmos' 
              ? '1px solid #059669' 
              : '1px solid rgba(148, 163, 184, 0.2)',
            padding: '14px 18px',
            borderRadius: '6px',
            color: '#F8FAFC',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '14px',
            letterSpacing: '0.025em',
            transition: 'all 0.2s ease',
            width: '100%',
            textAlign: 'left',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
          onMouseEnter={(e) => {
            if (selectedMissile !== 'brahmos') {
              e.target.style.background = 'rgba(71, 85, 105, 0.8)';
              e.target.style.borderColor = 'rgba(148, 163, 184, 0.3)';
            }
          }}
          onMouseLeave={(e) => {
            if (selectedMissile !== 'brahmos') {
              e.target.style.background = 'rgba(51, 65, 85, 0.8)';
              e.target.style.borderColor = 'rgba(148, 163, 184, 0.2)';
            }
          }}
        >
          <div>
            <div style={{ fontWeight: '600' }}>BRAHMOS</div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
              Cruise Missile • IN/RU
            </div>
          </div>
          {selectedMissile === 'brahmos' && (
            <div style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              background: '#10B981' 
            }} />
          )}
        </button>
        
        <button 
          onClick={() => handleMissileChange('agni5')}
          style={{
            background: selectedMissile === 'agni5' 
              ? 'linear-gradient(135deg, #059669 0%, #065F46 100%)' 
              : 'rgba(51, 65, 85, 0.8)',
            border: selectedMissile === 'agni5' 
              ? '1px solid #059669' 
              : '1px solid rgba(148, 163, 184, 0.2)',
            padding: '14px 18px',
            borderRadius: '6px',
            color: '#F8FAFC',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '14px',
            letterSpacing: '0.025em',
            transition: 'all 0.2s ease',
            width: '100%',
            textAlign: 'left',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
          onMouseEnter={(e) => {
            if (selectedMissile !== 'agni5') {
              e.target.style.background = 'rgba(71, 85, 105, 0.8)';
              e.target.style.borderColor = 'rgba(148, 163, 184, 0.3)';
            }
          }}
          onMouseLeave={(e) => {
            if (selectedMissile !== 'agni5') {
              e.target.style.background = 'rgba(51, 65, 85, 0.8)';
              e.target.style.borderColor = 'rgba(148, 163, 184, 0.2)';
            }
          }}
        >
          <div>
            <div style={{ fontWeight: '600' }}>AGNI V</div>
            <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
              Ballistic Missile • IN
            </div>
          </div>
          {selectedMissile === 'agni5' && (
            <div style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              background: '#10B981' 
            }} />
          )}
        </button>
      </div>

      {/* Status */}
      <div style={{
        background: 'rgba(31, 41, 55, 0.5)',
        border: '1px solid rgba(148, 163, 184, 0.1)',
        borderRadius: '6px',
        padding: '12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <div style={{ 
            color: '#94A3B8', 
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '2px'
          }}>
            ACTIVE SYSTEM
          </div>
          <div style={{ 
            color: '#F8FAFC', 
            fontSize: '14px', 
            fontWeight: '600' 
          }}>
            {selectedMissile.toUpperCase()}
          </div>
        </div>
        <div style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          background: '#10B981',
          boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.2)'
        }} />
      </div>
    </div>
  );
};


function App() {
  const [selectedMissile, setSelectedMissile] = useState('brahmos');
  const [missileData] = useState({
    brahmos: {
      speed: '3700 km/h (Mach 3)',
      range: '650 km',
      altitude: '10m - 15,000m',
      guidance: 'Inertial + Active Radar',
      warhead: '200-300 kg'
    },
    agni5: {
      speed: 'Mach 24+ (Re-entry)',
      range: '5,500+ km',
      altitude: '1,000+ km (Apogee)',
      guidance: 'Ring Laser Gyro INS',
      warhead: '1,500 kg'
    }
  });

  const [commandHistory, setCommandHistory] = useState([]);
  const [isAnomalyDetected, setIsAnomalyDetected] = useState(false);
  
  // Trajectory states
  const [showTrajectory, setShowTrajectory] = useState(false);
  const [launchPosition] = useState([0, 0, 0]);
  const [targetPosition] = useState([25, 0, 15]);

  const handleMissileSelect = (missileType) => {
    console.log('🎯 App.js - Selecting missile:', missileType);
    setSelectedMissile(missileType);
  };

  const handleCommand = (command) => {
    const commandLower = command.toLowerCase();
    const isAnomaly = commandLower.includes('attack') && 
                     commandLower.includes('same location');
    
    // Check for trajectory commands
    if (commandLower.includes('launch') || commandLower.includes('trajectory') || commandLower.includes('fire')) {
      setShowTrajectory(true);
    }
    
    setIsAnomalyDetected(isAnomaly);
    setCommandHistory(prev => [...prev, { 
      command, 
      timestamp: new Date().toLocaleTimeString(),
      anomaly: isAnomaly,
      missile: selectedMissile
    }]);
  };

  return (
    <div className="app">
      {/* MISSILE SELECTOR - OUTSIDE CANVAS */}
      <MissileSelector 
        selectedMissile={selectedMissile}
        onMissileSelect={handleMissileSelect}
      />

      <div className="canvas-container">
        <Canvas camera={{ position: [5, 2, 5], fov: 60 }}>
          <OrbitControls enablePan enableZoom enableRotate />
          
          {/* Lighting */}
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <pointLight position={[-10, -10, -5]} intensity={0.5} />
          
          {/* Space environment */}
          <Stars radius={300} depth={50} count={1000} factor={4} />
          
          {/* Earth Model */}
          <EarthModel />
          
          {/* 3D Missile Model - Will change based on selectedMissile */}
          <MissileModel 
            missileType={selectedMissile}
            position={launchPosition}
          />
          
          {/* Physics Trajectory */}
          <TrajectoryPath 
            missileType={selectedMissile}
            showTrajectory={showTrajectory}
            launchPosition={launchPosition}
            targetPosition={targetPosition}
          />
          
          {/* Target marker */}
          <mesh position={targetPosition}>
            <sphereGeometry args={[0.5]} />
            <meshBasicMaterial color="#ff0000" />
          </mesh>
          
          {/* NO HTML ELEMENTS INSIDE CANVAS! */}
        </Canvas>
      </div>
      
      {/* Professional Trajectory controls */}
<div style={{
  position: 'fixed',
  bottom: '30px',
  right: '30px',
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(148, 163, 184, 0.2)',
  borderRadius: '8px',
  padding: '20px',
  fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
  zIndex: 1000,
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
}}>
  <div style={{ 
    color: '#F8FAFC', 
    fontSize: '14px', 
    fontWeight: '600',
    marginBottom: '16px',
    letterSpacing: '0.025em'
  }}>
    TRAJECTORY CONTROL
  </div>
  
  <div style={{ display: 'flex', gap: '12px' }}>
    <button 
      onClick={() => setShowTrajectory(true)}
      style={{
        background: showTrajectory 
          ? 'linear-gradient(135deg, #059669 0%, #065F46 100%)' 
          : 'rgba(51, 65, 85, 0.8)',
        border: '1px solid rgba(148, 163, 184, 0.2)',
        padding: '10px 16px',
        borderRadius: '6px',
        color: '#F8FAFC',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: '500',
        letterSpacing: '0.025em',
        transition: 'all 0.2s ease'
      }}
    >
      SHOW PATH
    </button>
    <button 
      onClick={() => setShowTrajectory(false)}
      style={{
        background: 'rgba(185, 28, 28, 0.8)',
        border: '1px solid rgba(248, 113, 113, 0.3)',
        padding: '10px 16px',
        borderRadius: '6px',
        color: '#F8FAFC',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: '500',
        letterSpacing: '0.025em',
        transition: 'all 0.2s ease'
      }}
    >
      CLEAR
    </button>
  </div>
</div>

      
      <VoiceCommandPanel 
        selectedMissile={selectedMissile}
        missileData={missileData[selectedMissile]}
        onCommand={handleCommand}
        commandHistory={commandHistory}
        isAnomalyDetected={isAnomalyDetected}
      />
    </div>
  );
}

export default App;
