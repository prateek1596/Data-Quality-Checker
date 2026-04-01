import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAnalysisStore from '../store/analysisStore'
import FilePreview from '../components/upload/FilePreview'
import MissingValueCard from '../components/analysis/MissingValueCard'
import OutlierCard from '../components/analysis/OutlierCard'
import ImbalanceCard from '../components/analysis/ImbalanceCard'
import ShapCard from '../components/analysis/ShapCard'
import CorrelationHeatmap from '../components/charts/CorrelationHeatmap'
import DistributionPlot from '../components/charts/DistributionPlot'
import CleanTab from '../components/analysis/CleanTab'
import ExportButton from '../components/report/ExportButton'

const TABS = [
  { id: 'overview',     label: '📋 Overview' },
  { id: 'missing',      label: '🕳 Missing' },
  { id: 'outliers',     label: '📍 Outliers' },
  { id: 'imbalance',    label: '⚖️ Imbalance' },
  { id: 'shap',         label: '🧠 SHAP' },
  { id: 'correlation',  label: '🌡 Correlation' },
  { id: 'distribution', label: '📊 Distributions' },
  { id: 'clean',        label: '✨ Clean & Fix', highlight: true },
]

export default function AnalysisPage() {
  const navigate = useNavigate()
  const { result, activeTab, setActiveTab } = useAnalysisStore()
  const [waited, setWaited] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 300)
    return () => clearTimeout(t)
  }, [])

  if (!result && !waited) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--muted)', fontFamily: 'Syne' }}>Loading…</p>
      </div>
    )
  }

  if (!result) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 16, padding: '2rem',
      }}>
        <div style={{ fontSize: 48 }}>🔬</div>
        <h2 style={{ fontFamily: 'Syne', margin: 0 }}>No analysis result found</h2>
        <p style={{ color: 'var(--muted)', margin: 0, textAlign: 'center', maxWidth: 400 }}>
          Please upload a CSV from the home page first.
        </p>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '10px 24px', borderRadius: 8, border: 'none',
            background: 'var(--accent)', color: 'white',
            fontFamily: 'Syne', fontWeight: 600, fontSize: 14, cursor: 'pointer',
          }}
        >
          ← Upload a CSV
        </button>
      </div>
    )
  }

  const { missing_values, outliers, imbalance, shap, correlation, session_id } = result

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '0.75rem 1.5rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--card)', position: 'sticky', top: 0, zIndex: 10,
        flexWrap: 'wrap', gap: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => navigate('/')}
            style={{
              background: 'none', border: '1px solid var(--border)', borderRadius: 6,
              padding: '4px 10px', cursor: 'pointer', fontSize: 12, color: 'var(--muted)',
            }}
          >
            ← New file
          </button>
          <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>🔬 DQC</span>
        </div>
        <ExportButton sessionId={session_id} />
      </header>

      <div style={{ padding: '1.25rem 1.5rem', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        <FilePreview result={result} />

        {/* Quick stats */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
          {[
            { label: 'MISSING %', value: `${missing_values.total_missing_pct}%`, danger: missing_values.total_missing_pct > 10 },
            { label: 'OUTLIER ROWS', value: outliers.total_flagged_rows.toLocaleString(), danger: outliers.total_flagged_rows > 0 },
            { label: 'IMBALANCE', value: `${imbalance.imbalance_ratio}:1`, danger: imbalance.is_imbalanced },
            { label: 'TOP FEATURE', value: shap.feature_importance?.[0]?.feature || '—', danger: false },
            { label: 'HIGH CORR', value: `${correlation.high_correlation_pairs.length} pairs`, danger: correlation.high_correlation_pairs.length > 0 },
          ].map(({ label, value, danger }) => (
            <div key={label} className="stat-card" style={{ minWidth: 120 }}>
              <div style={{ color: 'var(--muted)', fontSize: 10, marginBottom: 4 }}>{label}</div>
              <div style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, color: danger ? 'var(--danger)' : 'var(--text)' }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', gap: 2, overflowX: 'auto', borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 14px', border: 'none', cursor: 'pointer',
                background: tab.highlight && activeTab !== tab.id ? 'var(--accent-dim)' : 'none',
                fontSize: 13, whiteSpace: 'nowrap', fontFamily: 'DM Mono',
                borderBottom: activeTab === tab.id ? '2px solid var(--accent)' : '2px solid transparent',
                color: activeTab === tab.id ? 'var(--accent)' : tab.highlight ? 'var(--accent)' : 'var(--muted)',
                fontWeight: activeTab === tab.id ? 600 : 400,
                marginBottom: -1, borderRadius: tab.highlight ? '6px 6px 0 0' : 0,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="card">
          {activeTab === 'overview' && (
            <div>
              <h2 style={{ fontFamily: 'Syne', marginTop: 0, fontSize: 20 }}>Dataset Overview</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 24 }}>
                {[
                  { label: 'Rows', value: result.rows.toLocaleString() },
                  { label: 'Columns', value: result.cols },
                  { label: 'Missing cells', value: `${missing_values.total_missing.toLocaleString()} (${missing_values.total_missing_pct}%)` },
                  { label: 'Outlier rows', value: outliers.total_flagged_rows.toLocaleString() },
                  { label: 'Target column', value: imbalance.target_column || 'Not detected' },
                  { label: 'Analysis time', value: `${result.analysis_time_sec}s` },
                ].map(({ label, value }) => (
                  <div key={label} className="stat-card">
                    <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>{label.toUpperCase()}</div>
                    <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{value}</div>
                  </div>
                ))}
              </div>

              <h3 style={{ fontFamily: 'Syne', fontSize: 15, marginBottom: 12 }}>Quality Scorecard</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  {
                    label: 'Missing data',
                    value: missing_values.total_missing_pct,
                    color: missing_values.total_missing_pct < 5 ? '#0f6e56' : missing_values.total_missing_pct < 20 ? '#d97706' : '#dc2626',
                    note: `${missing_values.total_missing_pct}% of all cells`,
                  },
                  {
                    label: 'Outlier rows',
                    value: result.rows > 0 ? (outliers.total_flagged_rows / result.rows) * 100 : 0,
                    color: (outliers.total_flagged_rows / result.rows) < 0.02 ? '#0f6e56' : '#d97706',
                    note: `${outliers.total_flagged_rows} rows flagged`,
                  },
                  {
                    label: 'Class imbalance',
                    value: Math.min((imbalance.imbalance_ratio - 1) * 10, 100),
                    color: imbalance.is_imbalanced ? '#dc2626' : '#0f6e56',
                    note: `${imbalance.imbalance_ratio}:1 ratio`,
                  },
                ].map(({ label, value, color, note }) => (
                  <div key={label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 13 }}>
                      <span style={{ fontWeight: 500 }}>{label}</span>
                      <span style={{ color: 'var(--muted)', fontSize: 12 }}>{note}</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${Math.min(Math.max(value, 0), 100)}%`, background: color }} />
                    </div>
                  </div>
                ))}
              </div>

              {imbalance.recommendation && (
                <div style={{ marginTop: 20, padding: '12px 16px', borderRadius: 8, background: 'var(--accent-dim)', fontSize: 13, lineHeight: 1.6 }}>
                  💡 {imbalance.recommendation}
                </div>
              )}

              {/* Quick action to Clean tab */}
              <div style={{
                marginTop: 24, padding: '16px 20px', borderRadius: 10,
                border: '1px dashed var(--accent)', background: 'var(--accent-dim)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
              }}>
                <div>
                  <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>Ready to clean this dataset?</div>
                  <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 2 }}>
                    Apply fixes and download a clean CSV in one click
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('clean')}
                  style={{
                    padding: '8px 18px', borderRadius: 8, border: 'none',
                    background: 'var(--accent)', color: 'white',
                    fontFamily: 'Syne', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                  }}
                >
                  ✨ Go to Clean & Fix →
                </button>
              </div>
            </div>
          )}

          {activeTab === 'missing'      && <div><h2 style={{ fontFamily: 'Syne', marginTop: 0, fontSize: 20 }}>Missing Values</h2><MissingValueCard data={missing_values} /></div>}
          {activeTab === 'outliers'     && <div><h2 style={{ fontFamily: 'Syne', marginTop: 0, fontSize: 20 }}>Outlier Detection</h2><OutlierCard data={outliers} /></div>}
          {activeTab === 'imbalance'    && <div><h2 style={{ fontFamily: 'Syne', marginTop: 0, fontSize: 20 }}>Class Imbalance</h2><ImbalanceCard data={imbalance} /></div>}
          {activeTab === 'shap'         && <div><h2 style={{ fontFamily: 'Syne', marginTop: 0, fontSize: 20 }}>SHAP Feature Importance</h2><ShapCard data={shap} /></div>}
          {activeTab === 'correlation'  && <div><h2 style={{ fontFamily: 'Syne', marginTop: 0, fontSize: 20 }}>Correlation Matrix</h2><CorrelationHeatmap data={correlation} /></div>}
          {activeTab === 'distribution' && <div><h2 style={{ fontFamily: 'Syne', marginTop: 0, fontSize: 20 }}>Column Distributions</h2><DistributionPlot data={result.distribution} /></div>}
          {activeTab === 'clean'        && <div><h2 style={{ fontFamily: 'Syne', marginTop: 0, fontSize: 20 }}>Clean & Fix Dataset</h2><p style={{ color: 'var(--muted)', fontSize: 13, marginTop: -8, marginBottom: 20 }}>Select operations, preview the change log, then download your cleaned CSV.</p><CleanTab /></div>}
        </div>
      </div>
    </div>
  )
}
