import { create } from 'zustand'

const useAnalysisStore = create((set) => ({
  result: null,
  uploadStatus: 'idle', // idle | uploading | success | error
  uploadProgress: 0,
  error: null,
  activeTab: 'overview',

  setResult: (result) => set({ result, uploadStatus: 'success', error: null }),
  setUploading: (progress) => set({ uploadStatus: 'uploading', uploadProgress: progress }),
  setError: (error) => set({ uploadStatus: 'error', error }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  reset: () => set({ result: null, uploadStatus: 'idle', uploadProgress: 0, error: null }),
}))

export default useAnalysisStore
