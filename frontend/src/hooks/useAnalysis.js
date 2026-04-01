import { useCallback } from 'react'
import { uploadCSV } from '../utils/api'
import useAnalysisStore from '../store/analysisStore'

export function useAnalysis() {
  const { setResult, setUploading, setError } = useAnalysisStore()

  const analyze = useCallback(async (file) => {
    setUploading(0)
    try {
      const result = await uploadCSV(file, (progress) => setUploading(progress))
      setResult(result)
      return result
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [setResult, setUploading, setError])

  return { analyze }
}
