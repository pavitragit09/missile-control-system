import React from 'react';

const HUDOverlay = ({ selectedMissile, targetCoords, missionStatus = "STANDBY" }) => (
  <div style={{
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '60px',
    background: 'linear-gradient(135deg, rgba(0,0,0,0.9), rgba(20,20,20,0.8))',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(74, 222, 128, 0.3)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 20px',
    zIndex: 1000,
    fontFamily: 'Courier New, monospace'
  }}>
    <div style={{ color: '#4ade80', fontSize: '18px', fontWeight: 'bold' }}>
      🛰️ VISIONX DEFENSE COMMAND
    </div>
    <div style={{ color: '#22d3ee', fontSize: '14px' }}>
      STATUS: {missionStatus} | TIME: {new Date().toLocaleTimeString()}
    </div>
    <div style={{ color: '#feca57', fontSize: '14px' }}>
      ACTIVE: {selectedMissile.toUpperCase()}
    </div>
  </div>
);

export default HUDOverlay;
