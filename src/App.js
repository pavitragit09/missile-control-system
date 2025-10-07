import React, { useState } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import MissileModel from './components/MissileModel';
import MissileSelector from './components/MissileSelector';
import VoiceCommandPanel from './components/VoiceCommandPanel';
// REMOVE THESE TWO IMPORTS
// import BlackHole from './components/BlackHole';
// import BlackHoleOverlay from './components/BlackHoleOverlay';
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

  const handleMissileSelect = (missileType) => {
    setSelectedMissile(missileType);
  };

  const handleCommand = (command) => {
    const commandLower = command.toLowerCase();
    const isAnomaly = commandLower.includes('attack') && 
                     commandLower.includes('same location');
    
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
      {/* REMOVE THIS LINE - Black Hole Overlay */}
      {/* <BlackHoleOverlay /> */}
      
      <div className="canvas-container">
        <Canvas camera={{ position: [5, 2, 5], fov: 60 }}>
          <OrbitControls enablePan enableZoom enableRotate />
          
          {/* Lighting */}
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <pointLight position={[-10, -10, -5]} intensity={0.5} />
          
          {/* Space environment */}
          <Stars radius={300} depth={50} count={1000} factor={4} />
          
          {/* Earth Model - Behind missiles */}
          <EarthModel />
          
          {/* Your 3D Missile Model */}
          <MissileModel 
            missileType={selectedMissile}
            position={[0, 0, 0]}
          />
          
          {/* REMOVE THESE TWO LINES - Black Hole Components */}
          {/* <BlackHole position={[5, 3, 2]} /> */}
          
          {/* UI Components */}
          <MissileSelector 
            selectedMissile={selectedMissile}
            onMissileSelect={handleMissileSelect}
          />
        </Canvas>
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
