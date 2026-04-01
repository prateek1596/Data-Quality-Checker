import { useState } from 'react'
import { getReportUrl } from '../utils/api'

export function useReport(sessionId) {
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState(null)

  const download = async () => {
    if (!sessionId) return
    setDownloading(true)
    setError(null)
    try {
      const url = getReportUrl(sessionId)
      const res = await fetch(url)
      if (!res.ok) throw new Error('Failed to generate report')
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `dqc-report-${sessionId.slice(0, 8)}.pdf`
      a.click()
      URL.revokeObjectURL(a.href)
    } catch (e) {
      setError(e.message)
    } finally {
      setDownloading(false)
    }
  }

  return { download, downloading, error }
}
