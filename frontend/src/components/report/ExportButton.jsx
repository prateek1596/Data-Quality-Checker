import { useReport } from '../../hooks/useReport'

export default function ExportButton({ sessionId }) {
  const { download, downloading, error } = useReport(sessionId)

  return (
    <div>
      <button
        onClick={download}
        disabled={downloading || !sessionId}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '10px 20px', borderRadius: 8, border: 'none',
          background: downloading ? 'var(--border)' : 'var(--accent)',
          color: downloading ? 'var(--muted)' : 'white',
          fontFamily: 'Syne', fontWeight: 600, fontSize: 14,
          cursor: downloading ? 'wait' : 'pointer',
          transition: 'background 0.2s',
        }}
      >
        {downloading ? '⏳ Generating…' : '📄 Export PDF Report'}
      </button>
      {error && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--danger)' }}>{error}</div>}
    </div>
  )
}
