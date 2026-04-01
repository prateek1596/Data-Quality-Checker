import { num, pct, outlierSeverity, truncate } from '../../utils/formatters'

export default function OutlierCard({ data }) {
  const { total_flagged_rows, columns, method } = data
  const withOutliers = columns.filter(c => c.flagged_count > 0)
    .sort((a, b) => b.flagged_count - a.flagged_count)

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>FLAGGED ROWS</div>
          <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 700, color: total_flagged_rows > 0 ? 'var(--warning)' : 'var(--accent)' }}>
            {total_flagged_rows.toLocaleString()}
          </div>
        </div>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>COLS WITH OUTLIERS</div>
          <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 700 }}>{withOutliers.length}</div>
        </div>
      </div>

      <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 16 }}>
        Method: {method}
      </div>

      {withOutliers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--accent)' }}>
          ✓ No significant outliers detected
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Column', 'Flagged', 'IQR Range', 'Min', 'Median', 'Max', 'Severity'].map(h => (
                  <th key={h} style={{ padding: '8px 10px', textAlign: 'left', color: 'var(--muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {withOutliers.map((col) => {
                const sev = outlierSeverity(col.flagged_pct)
                return (
                  <tr key={col.name} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '8px 10px', fontWeight: 500 }}>{truncate(col.name, 18)}</td>
                    <td style={{ padding: '8px 10px', color: 'var(--danger)' }}>
                      {col.flagged_count} <span style={{ color: 'var(--muted)' }}>({pct(col.flagged_pct)})</span>
                    </td>
                    <td style={{ padding: '8px 10px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                      [{num(col.iqr_lower)}, {num(col.iqr_upper)}]
                    </td>
                    <td style={{ padding: '8px 10px' }}>{num(col.min)}</td>
                    <td style={{ padding: '8px 10px' }}>{num(col.median)}</td>
                    <td style={{ padding: '8px 10px', color: 'var(--danger)' }}>{num(col.max)}</td>
                    <td style={{ padding: '8px 10px' }}>
                      <span className={`badge ${sev.cls}`}>{sev.label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
