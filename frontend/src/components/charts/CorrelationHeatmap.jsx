import { num, truncate } from '../../utils/formatters'

function corrColor(val) {
  const abs = Math.abs(val)
  if (val > 0) {
    const intensity = Math.round(abs * 180)
    return `rgb(${220 - intensity}, ${230 - intensity / 2}, 255)`
  } else {
    const intensity = Math.round(abs * 180)
    return `rgb(255, ${220 - intensity}, ${220 - intensity / 2})`
  }
}

function textColor(val) {
  return Math.abs(val) > 0.6 ? 'white' : 'var(--text)'
}

export default function CorrelationHeatmap({ data }) {
  const { matrix, columns, high_correlation_pairs } = data

  if (!columns || columns.length === 0) {
    return <div style={{ color: 'var(--muted)', textAlign: 'center', padding: '2rem' }}>Not enough numeric columns.</div>
  }

  const cellSize = Math.max(32, Math.min(56, Math.floor(480 / columns.length)))

  return (
    <div>
      {high_correlation_pairs.length > 0 && (
        <div style={{
          marginBottom: 20, padding: '12px 16px', borderRadius: 8,
          background: '#dbeafe', color: '#1e40af', fontSize: 13,
        }}>
          ⚠ {high_correlation_pairs.length} highly correlated pair{high_correlation_pairs.length > 1 ? 's' : ''} found (|r| ≥ 0.85):
          {high_correlation_pairs.slice(0, 3).map(p => (
            <span key={`${p.col1}-${p.col2}`} style={{ marginLeft: 8 }}>
              <b>{p.col1}</b> ↔ <b>{p.col2}</b> ({p.correlation})
            </span>
          ))}
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', fontSize: 10 }}>
          <thead>
            <tr>
              <th style={{ width: 90 }} />
              {columns.map(col => (
                <th key={col} style={{
                  width: cellSize, padding: '2px 1px',
                  fontWeight: 500, color: 'var(--muted)',
                  writingMode: 'vertical-rl', transform: 'rotate(180deg)',
                  maxHeight: 80, overflow: 'hidden',
                }}>
                  {truncate(col, 12)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {columns.map(rowCol => (
              <tr key={rowCol}>
                <td style={{ padding: '1px 6px 1px 0', fontWeight: 500, color: 'var(--muted)', whiteSpace: 'nowrap', fontSize: 10 }}>
                  {truncate(rowCol, 14)}
                </td>
                {columns.map(colCol => {
                  const val = matrix[rowCol]?.[colCol] ?? 0
                  return (
                    <td
                      key={colCol}
                      title={`${rowCol} ↔ ${colCol}: ${val}`}
                      style={{
                        width: cellSize, height: cellSize,
                        background: corrColor(val),
                        color: textColor(val),
                        textAlign: 'center',
                        fontFamily: 'DM Mono',
                        fontSize: cellSize < 40 ? 8 : 10,
                        cursor: 'default',
                      }}
                    >
                      {cellSize >= 40 ? num(val, 2) : ''}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
