import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { useAnalysis } from '../../hooks/useAnalysis'
import useAnalysisStore from '../../store/analysisStore'

export default function DropZone() {
  const navigate = useNavigate()
  const { analyze } = useAnalysis()
  const { uploadStatus, uploadProgress, error } = useAnalysisStore()
  const [dragOver, setDragOver] = useState(false)
  const [localError, setLocalError] = useState(null)

  const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
    setLocalError(null)

    if (rejectedFiles && rejectedFiles.length > 0) {
      setLocalError('File rejected — please upload a .csv file.')
      return
    }

    const file = acceptedFiles[0]
    if (!file) {
      setLocalError('No file selected.')
      return
    }

    // Extra check: ensure it ends with .csv regardless of MIME type
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setLocalError('Only .csv files are supported.')
      return
    }

    try {
      await analyze(file)
      navigate('/analysis')
    } catch (err) {
      // error already set in store via setError
    }
  }, [analyze, navigate])

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    // Accept all common CSV MIME types — Windows uses text/plain for CSVs
    accept: {
      'text/csv': ['.csv'],
      'text/plain': ['.csv'],
      'application/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
      'application/octet-stream': ['.csv'],
    },
    multiple: false,
    noClick: false,
    noKeyboard: false,
    onDragEnter: () => setDragOver(true),
    onDragLeave: () => setDragOver(false),
    onDropAccepted: () => setDragOver(false),
    onDropRejected: () => setDragOver(false),
  })

  const isUploading = uploadStatus === 'uploading'
  const displayError = localError || error

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className="relative cursor-pointer"
        style={{
          border: `2px dashed ${dragOver ? 'var(--accent)' : displayError ? '#dc2626' : 'var(--border)'}`,
          borderRadius: 16,
          padding: '3rem 2rem',
          textAlign: 'center',
          background: dragOver ? 'var(--accent-dim)' : 'var(--card)',
          transition: 'all 0.2s ease',
        }}
      >
        <input {...getInputProps()} />

        {isUploading ? (
          <div>
            <div style={{ fontSize: 40, marginBottom: 12 }}>⚙️</div>
            <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>
              Analyzing…
            </p>
            <div className="progress-bar" style={{ maxWidth: 300, margin: '0 auto' }}>
              <div className="progress-fill" style={{ width: `${uploadProgress}%`, background: 'var(--accent)' }} />
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 8 }}>{uploadProgress}%</p>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
            <p style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 22, marginBottom: 6 }}>
              Drop your CSV here
            </p>
            <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16 }}>
              or click to browse — max 50MB
            </p>
            {/* Explicit file button as fallback */}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); open() }}
              style={{
                padding: '8px 20px', borderRadius: 8, border: '1px solid var(--accent)',
                background: 'var(--accent)', color: 'white', cursor: 'pointer',
                fontFamily: 'Syne', fontWeight: 600, fontSize: 13, marginBottom: 16,
              }}
            >
              Browse file
            </button>
            <div>
              <span className="badge badge-green">CSV</span>{' '}
              <span className="badge badge-gray">any delimiter · any encoding</span>
            </div>
          </div>
        )}
      </div>

      {displayError && (
        <div style={{
          marginTop: 12, padding: '10px 16px', borderRadius: 8,
          background: '#fee2e2', color: '#dc2626', fontSize: 13,
        }}>
          ⚠ {displayError}
        </div>
      )}
    </div>
  )
}
