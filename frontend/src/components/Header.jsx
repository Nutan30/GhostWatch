import React from 'react';

export default function Header() {
  return (
    <header className="page-header">
      <div className="brand-row">
        <h1 className="brand-title">
          <span style={{ color: 'var(--accent)' }}>Ghost</span>Watch
        </h1>
        <span className="brand-subtitle">
          Public Sustainability Infrastructure Failure Detection
        </span>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginTop: '2px' }}>
        Cross-referencing municipal asset maintenance calendars with citizen grievance reports to identify silent outages.
      </p>
    </header>
  );
}
