import axios from 'axios'

// On Windows localhost:8000 is the FastAPI backend
// Vite proxy handles /api → backend when running dev
const BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 180000, // 3 min — SHAP can be slow on first run
})

api.interceptors.response.use(
  res => res,
  err => {
    const detail = err.response?.data?.detail
    const msg = Array.isArray(detail)
      ? detail.map(d => d.msg).join(', ')
      : detail || err.message || 'Request failed'
    console.error('[DQC API Error]', err.response?.status, msg)
    return Promise.reject(new Error(msg))
  }
)

export async function uploadCSV(file, onProgress) {
  const form = new FormData()
  form.append('file', file)

  console.log('[DQC] Uploading:', file.name, `(${(file.size / 1024).toFixed(1)} KB)`)

  const { data } = await api.post('/api/v1/analyze', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total))
      }
    },
  })

  console.log('[DQC] Analysis complete:', data.session_id?.slice(0, 8))
  return data
}

export function getReportUrl(sessionId) {
  return `${BASE_URL}/api/v1/report/${sessionId}`
}

export default api
