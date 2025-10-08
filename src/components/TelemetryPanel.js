import React, { useState, useEffect } from 'react';

const TelemetryPanel = ({ missileData, isLaunched, selectedMissile }) => {
  const [fuelLevel, setFuelLevel] = useState(100);
  const [systemHealth, setSystemHealth] = useState(95);

  // Simulate fuel consumption when launched
  useEffect(() => {
    if (isLaunched) {
      const interval = setInterval(() => {
        setFuelLevel(prev => Math.max(0, prev - 1));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isLaunched]);

  return (
    <div style={{
      position: 'fixed',
      top: '80px',
      right: '20px',
      width: '300px',
      background: 'rgba(0,0,0,0.9)',
      border: '2px solid #4ade80',
      borderRadius: '10px',
      padding: '15px',
      fontFamily: 'Courier New, monospace',
      fontSize: '12px'
    }}>
      <div style={{ color: '#4ade80', fontSize: '16px', marginBottom: '10px' }}>
        📊 TELEMETRY DATA - {selectedMissile.toUpperCase()}
      </div>
      
      {/* Fuel Level */}
      <div style={{ marginBottom: '8px' }}>
        <div style={{ color: '#fff', marginBottom: '2px' }}>Fuel Level: {fuelLevel.toFixed(0)}%</div>
        <div style={{ background: '#333', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ 
            background: fuelLevel > 50 ? 'linear-gradient(90deg, #4ade80, #22d3ee)' : 'linear-gradient(90deg, #ff6b6b, #feca57)', 
            height: '100%', 
            width: `${fuelLevel}%`,
            transition: 'width 0.5s ease'
          }} />
        </div>
      </div>
      
      {/* System Health */}
      <div style={{ marginBottom: '8px' }}>
        <div style={{ color: '#fff', marginBottom: '2px' }}>System Health: {systemHealth}%</div>
        <div style={{ background: '#333', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ background: '#4ade80', height: '100%', width: `${systemHealth}%` }} />
        </div>
      </div>
      
      {/* Missile Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '15px' }}>
        <div>
          <div style={{ color: '#22d3ee' }}>ALTITUDE</div>
          <div style={{ color: '#fff', fontSize: '14px' }}>{missileData?.altitude || 'N/A'}</div>
        </div>
        <div>
          <div style={{ color: '#22d3ee' }}>VELOCITY</div>
          <div style={{ color: '#fff', fontSize: '14px' }}>{missileData?.speed || 'N/A'}</div>
        </div>
        <div>
          <div style={{ color: '#22d3ee' }}>RANGE</div>
          <div style={{ color: '#fff', fontSize: '14px' }}>{missileData?.range || 'N/A'}</div>
        </div>
        <div>
          <div style={{ color: '#22d3ee' }}>WARHEAD</div>
          <div style={{ color: '#fff', fontSize: '14px' }}>{missileData?.warhead || 'N/A'}</div>
        </div>
      </div>

      {/* Launch Status */}
      <div style={{ 
        marginTop: '15px', 
        padding: '8px', 
        background: isLaunched ? 'rgba(255, 107, 107, 0.2)' : 'rgba(74, 222, 128, 0.2)',
        borderRadius: '5px',
        textAlign: 'center'
      }}>
        <div style={{ color: isLaunched ? '#ff6b6b' : '#4ade80', fontWeight: 'bold' }}>
          {isLaunched ? '🚀 MISSILE IN FLIGHT' : '⏳ STANDBY MODE'}
        </div>
      </div>
    </div>
  );
};

export default TelemetryPanel;
