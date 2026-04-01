import { num } from '../../utils/formatters'

function MiniHistogram({ bins, color = 'var(--accent)' }) {
  if (!bins || bins.length === 0) return null
  const maxCount = Math.max(...bins.map(b => b.count))
  const width = 200
  const height = 60
  const barW = width / bins.length

  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {bins.map((bin, i) => {
        const barH = (bin.count / maxCount) * (height - 4)
        return (
          <rect
            key={i}
            x={i * barW}
            y={height - barH}
            width={barW - 1}
            height={barH}
            fill={color}
            opacity={0.8}
          />
        )
      })}
    </svg>
  )
}

export default function DistributionPlot({ data }) {
  const { columns } = data

  if (!columns || columns.length === 0) {
    return <div style={{ color: 'var(--muted)', textAlign: 'center', padding: '2rem' }}>No numeric columns found.</div>
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
      {columns.map(col => {
        const skewColor = Math.abs(col.skewness) < 0.5 ? 'var(--accent)' : Math.abs(col.skewness) < 1 ? 'var(--warning)' : 'var(--danger)'
        return (
          <div key={col.name} style={{ background: 'var(--bg)', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {col.name}
            </div>
            <MiniHistogram bins={col.bins} color="var(--accent)" />
            <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <div style={{ fontSize: 10, color: 'var(--muted)' }}>μ {num(col.mean)}</div>
              <div style={{ fontSize: 10, color: 'var(--muted)' }}>σ {num(col.std)}</div>
              <div style={{ fontSize: 10, color: skewColor }}>skew {num(col.skewness)}</div>
              <div style={{ fontSize: 10, color: 'var(--muted)' }}>n={col.count.toLocaleString()}</div>
            </div>
            <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>{col.shape}</div>
          </div>
        )
      })}
    </div>
  )
}
