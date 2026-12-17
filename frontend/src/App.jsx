import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import KPICards from './components/KPICards';
import MapView from './components/MapView';
import AssetTable from './components/AssetTable';
import EvidenceDrilldown from './components/EvidenceDrilldown';
import EscalationCenter from './components/EscalationCenter';
import ResponsibleAI from './components/ResponsibleAI';
import LegalModal from './components/LegalModal';

export const CONFIDENCE_HIGH = 0.75;
export const CONFIDENCE_MEDIUM = 0.40;

export function getConfidenceMeta(score = 0) {
  if (score >= CONFIDENCE_HIGH) {
    return {
      color: '#b91c1c',
      pillClass: 'status-escalate',
      label: 'High Confidence (Likely Non-Functional)',
    };
  }
  if (score >= CONFIDENCE_MEDIUM) {
    return {
      color: '#d97706',
      pillClass: 'status-inspect',
      label: 'Medium Confidence (Inspection Advised)',
    };
  }
  return {
    color: '#15803d',
    pillClass: 'status-monitor',
    label: 'Low Risk (Likely Operational)',
  };
}

function matchesAssetFilters(asset, report, { selectedTypes, selectedWards, statusFilter, minConfidence }) {
  if (!report) return false;
  if (selectedTypes.length > 0 && !selectedTypes.includes(asset.asset_type)) return false;

  const ward = asset.location_name.split(',')[0].trim();
  if (selectedWards.length > 0 && !selectedWards.includes(ward)) return false;
  if (report.confidence_score < minConfidence) return false;

  const hasComplaints = Boolean(report.matched_complaints?.length);
  if (statusFilter === 'High Priority (Escalate)' && report.recommended_action !== 'escalate') return false;
  if (statusFilter === 'Silence Warning (Overdue Check)' && !(report.silence_flag && !hasComplaints)) return false;
  if (statusFilter === 'Active / Healthy' && (report.silence_flag || hasComplaints)) return false;
  return true;
}

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRerunning, setIsRerunning] = useState(false);

  const [activeTab, setActiveTab] = useState('map');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedWards, setSelectedWards] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All Assets');
  const [minConfidence, setMinConfidence] = useState(0.0);
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [legalModalType, setLegalModalType] = useState(null);

  const fetchAuditData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/audit');
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      setData(json);

      const types = Array.from(new Set(json.assets.map((a) => a.asset_type)));
      setSelectedTypes(types);

      const wards = Array.from(new Set(json.assets.map((a) => a.location_name.split(',')[0].trim()))).sort();
      setSelectedWards(wards);

      if (json.assets.length > 0 && !selectedAssetId) {
        setSelectedAssetId(json.assets[0].asset_id);
      }
      setError(null);
    } catch {
      setError('Unable to connect to the GhostWatch API. Verify that api.py is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditData();
  }, []);

  const handleRerun = async () => {
    try {
      setIsRerunning(true);
      const res = await fetch('/api/rerun', { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      await fetchAuditData();
    } catch (err) {
      alert('Failed to rerun pipeline: ' + err.message);
    } finally {
      setIsRerunning(false);
    }
  };

  const reportsById = useMemo(() => {
    if (!data?.reports) return {};
    return data.reports.reduce((acc, r) => {
      acc[r.asset_id] = r;
      return acc;
    }, {});
  }, [data?.reports]);

  const tracesById = useMemo(() => {
    return data?.traces || {};
  }, [data?.traces]);

  const allTypes = useMemo(() => {
    if (!data?.assets) return [];
    return Array.from(new Set(data.assets.map((a) => a.asset_type)));
  }, [data?.assets]);

  const allWards = useMemo(() => {
    if (!data?.assets) return [];
    return Array.from(new Set(data.assets.map((a) => a.location_name.split(',')[0].trim()))).sort();
  }, [data?.assets]);

  const typeDisplayMap = data?.type_display_map || {};

  const filteredAssets = useMemo(() => {
    if (!data?.assets) return [];
    const filters = { selectedTypes, selectedWards, statusFilter, minConfidence };
    return data.assets.filter((asset) => matchesAssetFilters(asset, reportsById[asset.asset_id], filters));
  }, [data?.assets, reportsById, selectedTypes, selectedWards, statusFilter, minConfidence]);

  const handleSelectAssetFromTable = (assetId) => {
    setSelectedAssetId(assetId);
    setActiveTab('evidence');
  };

  return (
    <div>
      <Header />

      <div id="dashboard" className="dashboard-shell">
        {loading && !data ? (
          <div className="panel" style={{ padding: '32px', textAlign: 'center' }}>
            <h2 className="dashboard-title" style={{ marginBottom: '6px' }}>
              Loading Audit Dashboard
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: '16px' }}>
              Evaluating maintenance schedules and citizen grievance records across municipal assets...
            </p>
            <div style={{ height: '5px', maxWidth: '360px', margin: '0 auto', background: 'var(--bg-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '48%', background: 'var(--accent)' }} />
            </div>
          </div>
        ) : error && !data ? (
          <div className="panel" style={{ borderLeft: '4px solid var(--accent)', padding: '24px' }}>
            <h2 className="dashboard-title" style={{ marginBottom: '6px' }}>
              Dashboard Waiting for API Connection
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: '16px' }}>
              {error}
            </p>
            <button type="button" className="btn btn-accent" onClick={fetchAuditData}>
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="app-container">
            <Sidebar
              allTypes={allTypes}
              typeDisplayMap={typeDisplayMap}
              selectedTypes={selectedTypes}
              setSelectedTypes={setSelectedTypes}
              allWards={allWards}
              selectedWards={selectedWards}
              setSelectedWards={setSelectedWards}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              minConfidence={minConfidence}
              setMinConfidence={setMinConfidence}
              onRerun={handleRerun}
              isRerunning={isRerunning}
              meta={data?.meta}
            />

            <main className="main-content">
              <div className="page-header">
                <h2 className="dashboard-title">Infrastructure Audit Dashboard</h2>
                <p className="dashboard-description">
                  Inspect confidence-scored municipal assets, ward map clusters, evidence trails, and inspection notices.
                </p>
              </div>

              <KPICards summary={data?.summary} />

              <nav className="tab-navigation" aria-label="Dashboard sections">
                <button
                  type="button"
                  className={`tab-link ${activeTab === 'map' ? 'active' : ''}`}
                  onClick={() => setActiveTab('map')}
                >
                  Overview and Map
                </button>

                <button
                  type="button"
                  className={`tab-link ${activeTab === 'table' ? 'active' : ''}`}
                  onClick={() => setActiveTab('table')}
                >
                  Asset Registry ({filteredAssets.length})
                </button>

                <button
                  type="button"
                  className={`tab-link ${activeTab === 'evidence' ? 'active' : ''}`}
                  onClick={() => setActiveTab('evidence')}
                >
                  Evidence Trail
                </button>

                <button
                  type="button"
                  className={`tab-link ${activeTab === 'escalation' ? 'active' : ''}`}
                  onClick={() => setActiveTab('escalation')}
                >
                  Escalation Notices ({data?.escalations?.length || 0})
                </button>

                <button
                  type="button"
                  className={`tab-link ${activeTab === 'safety' ? 'active' : ''}`}
                  onClick={() => setActiveTab('safety')}
                >
                  Responsible AI and Methodology
                </button>
              </nav>

              {activeTab === 'map' && (
                <MapView
                  filteredAssets={filteredAssets}
                  reportsById={reportsById}
                  typeDisplayMap={typeDisplayMap}
                  allTypes={allTypes}
                  allWards={allWards}
                />
              )}

              {activeTab === 'table' && (
                <AssetTable
                  filteredAssets={filteredAssets}
                  reportsById={reportsById}
                  typeDisplayMap={typeDisplayMap}
                  onSelectAsset={handleSelectAssetFromTable}
                />
              )}

              {activeTab === 'evidence' && (
                <EvidenceDrilldown
                  assets={data?.assets || []}
                  reportsById={reportsById}
                  tracesById={tracesById}
                  typeDisplayMap={typeDisplayMap}
                  selectedAssetId={selectedAssetId}
                  setSelectedAssetId={setSelectedAssetId}
                />
              )}

              {activeTab === 'escalation' && (
                <EscalationCenter
                  escalations={data?.escalations || []}
                  typeDisplayMap={typeDisplayMap}
                />
              )}

              {activeTab === 'safety' && <ResponsibleAI />}
            </main>
          </div>
        )}

        <footer className="legal-footer">
          <div>
            <div className="footer-primary">
              Built for the 1M1B AI for Sustainability Internship (IBM SkillsBuild &amp; AICTE) | SDG 11
            </div>
            <div className="footer-rai-note">
              Responsible AI: all flags use strictly hedged language (&ldquo;likely non-functional&rdquo;), citizen personal data is redacted before indexing, and verifiable evidence is shown for every flag.
            </div>
          </div>
          <div className="legal-links">
            <button
              type="button"
              className="legal-link-btn"
              onClick={() => setLegalModalType('terms')}
            >
              Terms of Service
            </button>
            <button
              type="button"
              className="legal-link-btn"
              onClick={() => setLegalModalType('privacy')}
            >
              Privacy Policy
            </button>
          </div>
        </footer>

        <LegalModal
          type={legalModalType}
          onClose={() => setLegalModalType(null)}
        />
      </div>
    </div>
  );
}
