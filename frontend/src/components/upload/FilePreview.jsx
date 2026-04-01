import { truncate } from '../../utils/formatters'

export default function FilePreview({ result }) {
  if (!result) return null

  const { filename, rows, cols, column_info } = result
  const hasIssues = result.missing_values.total_missing > 0 || result.outliers.total_flagged_rows > 0

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h3 style={{ margin: 0, fontFamily: 'Syne', fontSize: 16 }}>
            📄 {filename}
          </h3>
          <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 12 }}>
            {rows.toLocaleString()} rows × {cols} columns
            {' · '}analyzed in {result.analysis_time_sec}s
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <span className={`badge ${hasIssues ? 'badge-amber' : 'badge-green'}`}>
            {hasIssues ? '⚠ Issues found' : '✓ Clean dataset'}
          </span>
        </div>
      </div>

      <div style={{ marginTop: 16, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Column', 'Type', 'Missing', 'Unique', 'Sample'].map(h => (
                <th key={h} style={{ padding: '6px 10px', textAlign: 'left', color: 'var(--muted)', fontWeight: 500 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {column_info.slice(0, 8).map((col) => (
              <tr key={col.name} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '6px 10px', fontWeight: 500 }}>{truncate(col.name, 22)}</td>
                <td style={{ padding: '6px 10px' }}>
                  <span className={`badge badge-${col.inferred_type === 'numeric' ? 'blue' : col.inferred_type === 'categorical' ? 'green' : 'gray'}`}>
                    {col.inferred_type}
                  </span>
                </td>
                <td style={{ padding: '6px 10px', color: col.missing_pct > 0 ? 'var(--danger)' : 'var(--muted)' }}>
                  {col.missing_pct > 0 ? `${col.missing_pct}%` : '—'}
                </td>
                <td style={{ padding: '6px 10px', color: 'var(--muted)' }}>{col.unique_count}</td>
                <td style={{ padding: '6px 10px', color: 'var(--muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {col.sample_values.slice(0, 3).join(', ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {column_info.length > 8 && (
          <p style={{ color: 'var(--muted)', fontSize: 11, marginTop: 8, paddingLeft: 10 }}>
            +{column_info.length - 8} more columns
          </p>
        )}
      </div>
    </div>
  )
}
