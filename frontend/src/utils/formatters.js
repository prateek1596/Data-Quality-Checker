export function pct(value, decimals = 1) {
  return `${Number(value).toFixed(decimals)}%`
}

export function num(value, decimals = 2) {
  if (Math.abs(value) < 0.001 && value !== 0) {
    return value.toExponential(2)
  }
  return Number(value).toFixed(decimals)
}

export function truncate(str, max = 20) {
  return str.length > max ? str.slice(0, max) + '…' : str
}

export function severity(missingPct) {
  if (missingPct === 0) return { label: 'none', cls: 'badge-green' }
  if (missingPct < 5) return { label: 'low', cls: 'badge-blue' }
  if (missingPct < 20) return { label: 'moderate', cls: 'badge-amber' }
  return { label: 'high', cls: 'badge-red' }
}

export function outlierSeverity(pct) {
  if (pct < 1) return { label: 'minimal', cls: 'badge-green' }
  if (pct < 5) return { label: 'moderate', cls: 'badge-amber' }
  return { label: 'high', cls: 'badge-red' }
}
