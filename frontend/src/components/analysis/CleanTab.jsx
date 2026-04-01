import { useState } from 'react'
import useAnalysisStore from '../../store/analysisStore'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

const SEVERITY_STYLES = {
  info:    { bg: '#eff6ff', color: '#1d4ed8', icon: 'ℹ' },
  warning: { bg: '#fef9c3', color: '#854d0e', icon: '⚠' },
  success: { bg: '#dcfce7', color: '#15803d', icon: '✓' },
  error:   { bg: '#fee2e2', color: '#dc2626', icon: '✕' },
}

export default function CleanTab() {
  const { result } = useAnalysisStore()
  const [opts, setOpts] = useState({
    drop_duplicates: false,
    drop_cols_missing_pct: null,
    impute_strategy: null,
    cap_outliers: false,
    drop_remaining_missing_rows: false,
  })
  const [cleaning, setCleaning] = useState(false)
  const [cleanResult, setCleanResult] = useState(null)
  const [error, setError] = useState(null)
  const [downloading, setDownloading] = useState(false)

  if (!result) return null

  const { missing_values, outliers } = result
  const hasAnyMissing = missing_values.total_missing > 0
  const hasOutliers = outliers.total_flagged_rows > 0

  const toggle = (key) => setOpts(o => ({ ...o, [key]: !o[key] }))
  const set = (key, val) => setOpts(o => ({ ...o, [key]: val }))

  const anyOptionSelected = opts.drop_duplicates || opts.drop_cols_missing_pct !== null ||
    opts.impute_strategy !== null || opts.cap_outliers || opts.drop_remaining_missing_rows

  const runCleaning = async () => {
    setCleaning(true)
    setError(null)
    setCleanResult(null)
    try {
      const payload = { session_id: result.session_id, ...opts }
      const res = await fetch(`${BASE_URL}/api/v1/clean`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Cleaning failed')
      }
      const data = await res.json()
      setCleanResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setCleaning(false)
    }
  }

  const downloadCSV = async () => {
    if (!cleanResult?.download_token) return
    setDownloading(true)
    try {
      const url = `${BASE_URL}/api/v1/clean/download/${cleanResult.download_token}`
      const res = await fetch(url)
      if (!res.ok) throw new Error('Download failed')
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `cleaned_${result.filename}`
      a.click()
      URL.revokeObjectURL(a.href)
    } catch (e) {
      setError(e.message)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div>
      {/* Options panel */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 24 }}>

        {/* Duplicates */}
        <OptionCard
          title="Drop duplicate rows"
          description="Remove rows that are exact copies"
          icon="🔁"
          enabled={opts.drop_duplicates}
          onToggle={() => toggle('drop_duplicates')}
        />

        {/* Missing: impute */}
        <div style={{
          background: 'var(--bg)', borderRadius: 10, padding: '14px 16px',
          border: `1px solid ${opts.impute_strategy ? 'var(--accent)' : 'var(--border)'}`,
          opacity: hasAnyMissing ? 1 : 0.5,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>
                🕳 Impute missing values
              </div>
              <div style={{ color: 'var(--muted)', fontSize: 11 }}>
                {missing_values.total_missing.toLocaleString()} missing cells detected
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['median', 'mean', 'mode'].map(s => (
              <button
                key={s}
                disabled={!hasAnyMissing}
                onClick={() => set('impute_strategy', opts.impute_strategy === s ? null : s)}
                style={{
                  padding: '4px 12px', borderRadius: 6, border: '1px solid',
                  borderColor: opts.impute_strategy === s ? 'var(--accent)' : 'var(--border)',
                  background: opts.impute_strategy === s ? 'var(--accent)' : 'transparent',
                  color: opts.impute_strategy === s ? 'white' : 'var(--text)',
                  cursor: hasAnyMissing ? 'pointer' : 'not-allowed',
                  fontSize: 12, fontFamily: 'DM Mono',
                }}
              >
                {s}
              </button>
            ))}
          </div>
          {opts.impute_strategy && (
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--accent)' }}>
              Numeric → {opts.impute_strategy} · Categorical → mode
            </div>
          )}
        </div>

        {/* Drop high-missing columns */}
        <div style={{
          background: 'var(--bg)', borderRadius: 10, padding: '14px 16px',
          border: `1px solid ${opts.drop_cols_missing_pct !== null ? 'var(--accent)' : 'var(--border)'}`,
          opacity: hasAnyMissing ? 1 : 0.5,
        }}>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>📉 Drop high-missing columns</div>
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 10 }}>
            Drop columns above a missing % threshold
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[30, 50, 80].map(pct => (
              <button
                key={pct}
                disabled={!hasAnyMissing}
                onClick={() => set('drop_cols_missing_pct', opts.drop_cols_missing_pct === pct ? null : pct)}
                style={{
                  padding: '4px 12px', borderRadius: 6, border: '1px solid',
                  borderColor: opts.drop_cols_missing_pct === pct ? 'var(--accent)' : 'var(--border)',
                  background: opts.drop_cols_missing_pct === pct ? 'var(--accent)' : 'transparent',
                  color: opts.drop_cols_missing_pct === pct ? 'white' : 'var(--text)',
                  cursor: hasAnyMissing ? 'pointer' : 'not-allowed',
                  fontSize: 12, fontFamily: 'DM Mono',
                }}
              >
                ≥{pct}%
              </button>
            ))}
          </div>
        </div>

        {/* Cap outliers */}
        <OptionCard
          title="Cap outliers (IQR)"
          description={`${outliers.total_flagged_rows} outlier rows — clip to [Q1-1.5×IQR, Q3+1.5×IQR]`}
          icon="📍"
          enabled={opts.cap_outliers}
          onToggle={() => toggle('cap_outliers')}
          disabled={!hasOutliers}
        />

        {/* Drop remaining missing rows */}
        <OptionCard
          title="Drop rows with missing values"
          description="Remove any row that still has a NaN after imputation"
          icon="🗑"
          enabled={opts.drop_remaining_missing_rows}
          onToggle={() => toggle('drop_remaining_missing_rows')}
          disabled={!hasAnyMissing}
        />
      </div>

      {/* Run button */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 24 }}>
        <button
          onClick={runCleaning}
          disabled={cleaning || !anyOptionSelected}
          style={{
            padding: '10px 24px', borderRadius: 8, border: 'none',
            background: !anyOptionSelected ? 'var(--border)' : cleaning ? 'var(--accent-light)' : 'var(--accent)',
            color: !anyOptionSelected ? 'var(--muted)' : 'white',
            fontFamily: 'Syne', fontWeight: 700, fontSize: 14,
            cursor: anyOptionSelected && !cleaning ? 'pointer' : 'not-allowed',
            transition: 'background 0.2s',
          }}
        >
          {cleaning ? '⚙ Cleaning…' : '✨ Apply Fixes'}
        </button>
        {!anyOptionSelected && (
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Select at least one option above</span>
        )}
      </div>

      {error && (
        <div style={{ padding: '10px 16px', borderRadius: 8, background: '#fee2e2', color: '#dc2626', fontSize: 13, marginBottom: 16 }}>
          ⚠ {error}
        </div>
      )}

      {/* Results */}
      {cleanResult && (
        <div>
          {/* Stats comparison */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'ROWS', before: cleanResult.original_rows, after: cleanResult.cleaned_rows },
              { label: 'COLUMNS', before: cleanResult.original_cols, after: cleanResult.cleaned_cols },
              { label: 'MISSING CELLS', before: cleanResult.missing_before, after: cleanResult.missing_after },
            ].map(({ label, before, after }) => {
              const improved = after < before
              const diff = before - after
              return (
                <div key={label} className="stat-card">
                  <div style={{ color: 'var(--muted)', fontSize: 10, marginBottom: 6 }}>{label}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 700 }}>{after.toLocaleString()}</span>
                    {diff !== 0 && (
                      <span style={{ fontSize: 11, color: improved ? '#15803d' : '#dc2626' }}>
                        {improved ? '↓' : '↑'}{diff.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--muted)' }}>was {before.toLocaleString()}</div>
                </div>
              )
            })}
          </div>

          {/* Change log */}
          <h4 style={{ fontFamily: 'Syne', fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>CHANGE LOG</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
            {cleanResult.log.map((entry, i) => {
              const style = SEVERITY_STYLES[entry.severity] || SEVERITY_STYLES.info
              return (
                <div key={i} style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: style.bg, color: style.color,
                  fontSize: 13,
                }}>
                  <span style={{ marginRight: 8, fontWeight: 700 }}>{style.icon}</span>
                  {entry.description}
                  {entry.details && entry.details.length > 0 && (
                    <ul style={{ margin: '6px 0 0 20px', padding: 0, fontSize: 11 }}>
                      {entry.details.map((d, j) => <li key={j}>{d}</li>)}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>

          {/* Download button */}
          <button
            onClick={downloadCSV}
            disabled={downloading}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '12px 28px', borderRadius: 8, border: 'none',
              background: downloading ? 'var(--border)' : '#15803d',
              color: 'white', fontFamily: 'Syne', fontWeight: 700,
              fontSize: 15, cursor: downloading ? 'wait' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {downloading ? '⏳ Preparing…' : `⬇ Download cleaned_${result.filename}`}
          </button>
          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)' }}>
            {cleanResult.cleaned_rows.toLocaleString()} rows × {cleanResult.cleaned_cols} columns
            · {cleanResult.missing_after} missing cells remaining
          </div>
        </div>
      )}
    </div>
  )
}

function OptionCard({ title, description, icon, enabled, onToggle, disabled = false }) {
  return (
    <div
      onClick={disabled ? undefined : onToggle}
      style={{
        background: 'var(--bg)', borderRadius: 10, padding: '14px 16px',
        border: `1px solid ${enabled ? 'var(--accent)' : 'var(--border)'}`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'border-color 0.15s, background 0.15s',
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 3 }}>{icon} {title}</div>
          <div style={{ color: 'var(--muted)', fontSize: 11, lineHeight: 1.5 }}>{description}</div>
        </div>
        <div style={{
          width: 20, height: 20, borderRadius: 4, border: `2px solid ${enabled ? 'var(--accent)' : 'var(--border)'}`,
          background: enabled ? 'var(--accent)' : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, marginLeft: 12, marginTop: 2,
          transition: 'all 0.15s',
        }}>
          {enabled && <span style={{ color: 'white', fontSize: 12, lineHeight: 1 }}>✓</span>}
        </div>
      </div>
    </div>
  )
}
