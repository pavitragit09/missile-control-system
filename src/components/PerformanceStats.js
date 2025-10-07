import React from 'react';

function PerformanceStats({ stats }) {
  return (
    <div className="performance-stats">
      <div className="stats-title">Performance Monitor</div>
      <div className="stats-grid">
        <div className="stat-item">
          <span className="stat-label">FPS:</span>
          <span className="stat-value">{stats.fps || 60}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Draw Calls:</span>
          <span className="stat-value">{stats.drawCalls || 0}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Triangles:</span>
          <span className="stat-value">{stats.triangles || 0}K</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Memory:</span>
          <span className="stat-value">{stats.memoryUsage || 0}MB</span>
        </div>
      </div>
    </div>
  );
}

export default PerformanceStats;
