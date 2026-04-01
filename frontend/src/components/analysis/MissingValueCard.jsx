import { pct, severity, truncate } from '../../utils/formatters'

export default function MissingValueCard({ data }) {
  const { total_missing, total_missing_pct, columns, imputation_suggestions } = data
  const withMissing = columns.filter(c => c.missing_count > 0)
    .sort((a, b) => b.missing_pct - a.missing_pct)

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>TOTAL MISSING</div>
          <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 700, color: total_missing > 0 ? 'var(--danger)' : 'var(--accent)' }}>
            {total_missing.toLocaleString()}
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 12 }}>{pct(total_missing_pct)} of all cells</div>
        </div>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>COLS AFFECTED</div>
          <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 700 }}>{withMissing.length}</div>
          <div style={{ color: 'var(--muted)', fontSize: 12 }}>of {columns.length} columns</div>
        </div>
      </div>

      {withMissing.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--accent)' }}>
          ✓ No missing values detected
        </div>
      ) : (
        <div>
          <h4 style={{ fontFamily: 'Syne', fontSize: 13, marginBottom: 12, color: 'var(--muted)' }}>
            COLUMNS WITH MISSING VALUES
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {withMissing.map(col => {
              const sev = severity(col.missing_pct)
              const sugg = imputation_suggestions[col.name]
              return (
                <div key={col.name} style={{ background: 'var(--bg)', borderRadius: 8, padding: '10px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                    <span style={{ fontWeight: 500, fontSize: 13 }}>{truncate(col.name, 28)}</span>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span className={`badge ${sev.cls}`}>{sev.label}</span>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>{col.missing_count} / {pct(col.missing_pct)}</span>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{
                      width: `${col.missing_pct}%`,
                      background: col.missing_pct > 20 ? 'var(--danger)' : col.missing_pct > 5 ? 'var(--warning)' : 'var(--info)',
                    }} />
                  </div>
                  {sugg && (
                    <div style={{ marginTop: 6, fontSize: 11, color: 'var(--muted)' }}>
                      💡 Suggestion: <b>{sugg}</b>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
