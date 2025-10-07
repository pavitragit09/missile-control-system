import React, { useState, useRef, useEffect } from 'react';

const CommandPanel = ({ 
  selectedMissile, 
  missileData, 
  onCommand, 
  commandHistory, 
  isAnomalyDetected 
}) => {
  const [command, setCommand] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);
  const historyRef = useRef();

  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }
  }, [commandHistory]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (command.trim()) {
      onCommand(command);
      setCommand('');
    }
  };

  const sampleCommands = [
    `Set target coordinates: 28.6139°N, 77.2090°E`,
    `Launch sequence initiated for ${selectedMissile.toUpperCase()}`,
    `Abort mission - return to base`,
    `Attack same location (anomaly trigger)`,
    `System diagnostic check`
  ];

  return (
    <div className={`command-panel ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <div className="panel-header">
        <h2>{selectedMissile.toUpperCase()} Control System</h2>
        <button 
          className="toggle-btn"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? '←' : '→'}
        </button>
      </div>

      {isExpanded && (
        <>
          <div className="missile-specs">
            <h3>Specifications</h3>
            <div className="spec-grid">
              <div className="spec-item">
                <span className="spec-label">Speed:</span>
                <span className="spec-value">{missileData.speed}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Range:</span>
                <span className="spec-value">{missileData.range}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Altitude:</span>
                <span className="spec-value">{missileData.altitude}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Guidance:</span>
                <span className="spec-value">{missileData.guidance}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Warhead:</span>
                <span className="spec-value">{missileData.warhead}</span>
              </div>
            </div>
          </div>

          <div className="command-section">
            <h3>Mission Command</h3>
            <form onSubmit={handleSubmit} className="command-form">
              <textarea
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="Enter mission command..."
                className="command-input"
                rows="3"
              />
              <button type="submit" className="submit-btn">
                Execute Command
              </button>
            </form>

            <div className="sample-commands">
              <h4>Sample Commands:</h4>
              {sampleCommands.map((cmd, index) => (
                <button
                  key={index}
                  className="sample-cmd-btn"
                  onClick={() => setCommand(cmd)}
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          <div className="command-history">
            <h3>Command History</h3>
            <div className="history-container" ref={historyRef}>
              {commandHistory.map((entry, index) => (
                <div 
                  key={index} 
                  className={`history-entry ${entry.anomaly ? 'anomaly' : ''}`}
                >
                  <div className="history-header">
                    <span className="timestamp">{entry.timestamp}</span>
                    <span className="missile-tag">{entry.missile.toUpperCase()}</span>
                    {entry.anomaly && <span className="anomaly-tag">⚠️ ANOMALY</span>}
                  </div>
                  <div className="history-command">{entry.command}</div>
                </div>
              ))}
            </div>
          </div>

          {isAnomalyDetected && (
            <div className="anomaly-alert">
              <h3>🚨 ANOMALY DETECTED</h3>
              <p>ML Model has flagged potential security risk in the last command.</p>
              <button className="alert-btn">Review Command</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CommandPanel;
