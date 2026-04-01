import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import DropZone from '../components/upload/DropZone'
import useAnalysisStore from '../store/analysisStore'

export default function HomePage() {
  const navigate = useNavigate()
  const { result, reset } = useAnalysisStore()

  useEffect(() => {
    reset()
  }, [])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '1rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--card)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>🔬</span>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>
            DQC
          </span>
        </div>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>Dataset Quality Checker</span>
      </header>

      {/* Hero */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem', maxWidth: 580 }}>
          <h1 style={{
            fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(2rem, 6vw, 3rem)',
            letterSpacing: '-1.5px', margin: '0 0 1rem',
            lineHeight: 1.1,
          }}>
            Know your data<br />
            <span style={{ color: 'var(--accent)' }}>before you model it.</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 15, lineHeight: 1.7, margin: 0 }}>
            Drop any CSV and get instant analysis — missing values, outliers, class imbalance,
            SHAP feature importance, correlations, and a downloadable PDF report.
          </p>
        </div>

        <DropZone />

        {/* Feature pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 32, justifyContent: 'center' }}>
          {[
            ['🕳', 'Missing Values'],
            ['📍', 'Outlier Detection'],
            ['⚖️', 'Class Imbalance'],
            ['🧠', 'SHAP Features'],
            ['🌡', 'Correlation Matrix'],
            ['📄', 'PDF Export'],
          ].map(([icon, label]) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 99,
              border: '1px solid var(--border)', background: 'var(--card)',
              fontSize: 12, color: 'var(--muted)',
            }}>
              <span>{icon}</span> {label}
            </div>
          ))}
        </div>
      </main>

      <footer style={{ textAlign: 'center', padding: '1rem', fontSize: 11, color: 'var(--muted)' }}>
        Built with FastAPI · React · scikit-learn · SHAP
      </footer>
    </div>
  )
}
