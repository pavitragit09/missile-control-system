import React from 'react';

function SystemHeader({ 
  systemStatus, 
  selectedMissile, 
  realTimeData, 
  isAnomalyDetected 
}) {
  return (
    <header className="system-header">
      <div className="system-title">BRAHMOS Control System</div>
      <div className="status-indicators">
        <div className="status-indicator">
          <div className={`status-dot ${systemStatus.toLowerCase()}`}></div>
          <span>SYSTEM: {systemStatus}</span>
        </div>
        <div className="status-indicator">
          <div className="status-dot"></div>
          <span>MISSILE: {selectedMissile.toUpperCase()}</span>
        </div>
        {isAnomalyDetected && (
          <div className="status-indicator anomaly">
            <div className="status-dot warning"></div>
            <span>⚠️ ANOMALY DETECTED</span>
          </div>
        )}
        <div className="status-indicator">
          <div className="status-dot"></div>
          <span>SIGNAL: {realTimeData.communicationSignal}</span>
        </div>
      </div>
    </header>
  );
}

export default SystemHeader;
