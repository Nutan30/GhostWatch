import React from 'react';

export default function Header() {
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="landing-wrapper">
      {/* Landing Hero */}
      <section className="hero-section" aria-label="Introduction">
        <h1 className="hero-title">
          <span style={{ color: 'var(--accent)' }}>GhostWatch</span>: finds public sustainability assets that have silently stopped working
        </h1>
        <p className="hero-subtext">
          Solar streetlights, water ATMs and EV chargers fail without anyone reporting them. GhostWatch flags them before citizens have to complain.
        </p>
        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => scrollToSection('dashboard')}
          >
            View Dashboard
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => scrollToSection('how-it-works')}
          >
            See How It Works
          </button>
        </div>
      </section>

      {/* Three Short Sections: WHY, WHAT, HOW */}
      <div className="overview-sections">
        <section className="overview-block" aria-label="Why GhostWatch">
          <div className="overview-kicker">Why</div>
          <div className="cards-grid-3">
            <div className="info-card">
              <h2 className="info-card-title">Maintenance silence goes untracked</h2>
              <p className="info-card-text">
                Public assets rarely emit outage alerts, so missed service schedules go unnoticed for months.
              </p>
            </div>
            <div className="info-card">
              <h2 className="info-card-title">Citizen complaints are incomplete</h2>
              <p className="info-card-text">
                Underserved wards report fewer tickets, leaving silent outages invisible to complaint-only queues.
              </p>
            </div>
            <div className="info-card">
              <h2 className="info-card-title">Public funds are wasted</h2>
              <p className="info-card-text">
                Idle infrastructure loses active contractor warranty coverage and delays essential services.
              </p>
            </div>
          </div>
        </section>

        <section className="overview-block" aria-label="What GhostWatch provides">
          <div className="overview-kicker">What</div>
          <div className="cards-grid-3">
            <div className="info-card">
              <h2 className="info-card-title">Ranked likely-failed assets</h2>
              <p className="info-card-text">
                Prioritized registry sorted by confidence score so teams inspect the highest-risk assets first.
              </p>
            </div>
            <div className="info-card">
              <h2 className="info-card-title">Ward-level map view</h2>
              <p className="info-card-text">
                Interactive map coloring every audited streetlight, water ATM, EV charger, and rainwater unit by confidence.
              </p>
            </div>
            <div className="info-card">
              <h2 className="info-card-title">Per-asset evidence trail</h2>
              <p className="info-card-text">
                Maintenance gap metrics, matched citizen grievances, warranty status, and full step-by-step trace.
              </p>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="overview-block" aria-label="How GhostWatch works">
          <div className="overview-kicker">How</div>
          <div className="cards-grid-4">
            <div className="info-card">
              <span className="step-badge">Step 1</span>
              <h2 className="info-card-title">Asset registry</h2>
              <p className="info-card-text">
                Loads asset locations, service intervals, maintenance dates, and warranty records.
              </p>
            </div>
            <div className="info-card">
              <span className="step-badge">Step 2</span>
              <h2 className="info-card-title">Silence score</h2>
              <p className="info-card-text">
                Measures overdue maintenance time gaps independently of complaint volume.
              </p>
            </div>
            <div className="info-card">
              <span className="step-badge">Step 3</span>
              <h2 className="info-card-title">Match complaints with RAG</h2>
              <p className="info-card-text">
                Retrieves and scores nearby free-text grievances using semantic and ward matching.
              </p>
            </div>
            <div className="info-card">
              <span className="step-badge">Step 4</span>
              <h2 className="info-card-title">Hedged flag report</h2>
              <p className="info-card-text">
                Produces a confidence-scored report with verifiable evidence and hedged wording.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
