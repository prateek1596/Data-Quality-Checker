import { num } from '../../utils/formatters'

export default function ShapCard({ data }) {
  const { target_column, feature_importance, model_accuracy, note } = data

  if (!feature_importance || feature_importance.length === 0) {
    return (
      <div style={{ padding: '2rem', color: 'var(--muted)', textAlign: 'center' }}>
        {note || 'SHAP analysis not available.'}
      </div>
    )
  }

  const top = feature_importance.slice(0, 12)
  const maxImp = top[0]?.importance || 1

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>TARGET</div>
          <div style={{ fontFamily: 'Syne', fontWeight: 700 }}>{target_column}</div>
        </div>
        <div className="stat-card">
          <div style={{ color: 'var(--muted)', fontSize: 11, marginBottom: 4 }}>MODEL ACCURACY</div>
          <div style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 700, color: 'var(--accent)' }}>
            {(model_accuracy * 100).toFixed(1)}%
          </div>
        </div>
      </div>

      <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 16 }}>{note}</div>

      <h4 style={{ fontFamily: 'Syne', fontSize: 13, marginBottom: 12, color: 'var(--muted)' }}>
        FEATURE IMPORTANCE RANKING
      </h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {top.map((f, i) => (
          <div key={f.feature}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 20, height: 20, borderRadius: 4, fontSize: 10, fontWeight: 700,
                  background: i === 0 ? 'var(--accent)' : 'var(--border)',
                  color: i === 0 ? 'white' : 'var(--muted)',
                }}>
                  {i + 1}
                </span>
                {f.feature}
              </span>
              <span style={{ color: 'var(--muted)', fontFamily: 'DM Mono' }}>{num(f.importance, 5)}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{
                width: `${(f.importance / maxImp) * 100}%`,
                background: i === 0 ? 'var(--accent)' : i < 3 ? 'var(--accent-light)' : '#94a3b8',
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
