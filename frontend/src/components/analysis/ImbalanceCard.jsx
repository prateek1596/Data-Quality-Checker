import { pct, num } from '../../utils/formatters'

export default function ImbalanceCard({ data }) {
  const { target_column, class_counts, class_pcts, imbalance_ratio, is_imbalanced, recommendation } = data

  if (!target_column) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
        No target column detected automatically.
      </div>
    )
  }

  const classes = Object.keys(class_counts)
  const COLORS = ['#0f6e56', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']
  const total = Object.values(class_counts).reduce((a, b) => a + b, 0)

  // Simple donut via SVG
  let cumulativePct = 0
  const slices = classes.map((cls, i) => {
    const pctVal = (class_counts[cls] / total) * 100
    const start = cumulativePct
    cumulativePct += pctVal
    return { cls, pctVal, start, color: COLORS[i % COLORS.length] }
  })

  const r = 60
  const cx = 80
  const cy = 80
  const svgSlices = slices.map(({ pctVal, start, color, cls }) => {
    const startAngle = (start / 100) * 2 * Math.PI - Math.PI / 2
    const endAngle = ((start + pctVal) / 100) * 2 * Math.PI - Math.PI / 2
    const x1 = cx + r * Math.cos(startAngle)
    const y1 = cy + r * Math.sin(startAngle)
    const x2 = cx + r * Math.cos(endAngle)
    const y2 = cy + r * Math.sin(endAngle)
    const large = pctVal > 50 ? 1 : 0
    return (
      <path
        key={cls}
        d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`}
        fill={color}
        stroke="white"
        strokeWidth="2"
      />
    )
  })

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>TARGET COLUMN</div>
          <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700 }}>{target_column}</div>
        </div>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>IMBALANCE RATIO</div>
          <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 700, color: is_imbalanced ? 'var(--danger)' : 'var(--accent)' }}>
            {num(imbalance_ratio, 1)}:1
          </div>
        </div>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>STATUS</div>
          <span className={`badge ${is_imbalanced ? 'badge-red' : 'badge-green'}`} style={{ fontSize: 13, padding: '4px 12px' }}>
            {is_imbalanced ? 'Imbalanced' : 'Balanced'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'center', marginBottom: 20 }}>
        <svg width="160" height="160" viewBox="0 0 160 160">
          {svgSlices}
          <circle cx={cx} cy={cy} r={r * 0.55} fill="white" />
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize="11" fill="#6b7c78">
            {classes.length} classes
          </text>
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {classes.map((cls, i) => (
            <div key={cls} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, background: COLORS[i % COLORS.length] }} />
              <span style={{ fontSize: 13 }}>
                <b>{cls}</b> — {class_counts[cls].toLocaleString()} rows ({pct(class_pcts[cls] || 0)})
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        padding: '12px 16px', borderRadius: 8,
        background: is_imbalanced ? '#fef3c7' : '#dcfce7',
        color: is_imbalanced ? '#92400e' : '#15803d',
        fontSize: 13,
      }}>
        💡 {recommendation}
      </div>
    </div>
  )
}
