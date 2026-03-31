import React from 'react';

const ProgressBar = ({ current, max, color = '#e63946', label = '', animated = false }) => {
  const pct = Math.max(0, Math.min(100, (current / max) * 100));

  return (
    <div className="progress-bar-wrapper">
      {label && <span className="progress-label">{label}: {current}/{max}</span>}
      <div className="progress-track">
        <div
          className={`progress-fill ${animated ? 'progress-animated' : ''}`}
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;