import { useState, useCallback, useRef } from 'react'
import { analyzeImage } from './lib/mockDetector'
import './index.css'

// Brain Icon Component
const BrainIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="26" height="26">
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-1.5" />
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-1.5" />
  </svg>
)

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="44" height="44">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17,8 12,3 7,8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" width="44" height="44">
    <polyline points="20,6 9,17 4,12" />
  </svg>
)

const ScanIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
    <path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <circle cx="12" cy="12" r="3" />
    <path d="m16 16-1.5-1.5" />
  </svg>
)

function App() {
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState({ stage: '', progress: 0 })
  const [history, setHistory] = useState([])
  const [selectedHistoryId, setSelectedHistoryId] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [isDragOver, setIsDragOver] = useState(false)

  const fileInputRef = useRef(null)
  const imageRef = useRef(null)

  const handleFileSelect = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select a valid image file')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      setImage(file)
      setImagePreview(e.target.result)
      setAnalysisResult(null)
      setZoom(1)
    }
    reader.readAsDataURL(file)
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    handleFileSelect(file)
  }, [handleFileSelect])

  const handleInputChange = useCallback((e) => {
    const file = e.target.files[0]
    handleFileSelect(file)
  }, [handleFileSelect])

  const handleAnalyze = useCallback(async () => {
    if (!image) return

    setIsAnalyzing(true)
    setAnalysisProgress({ stage: 'Initializing...', progress: 0 })

    try {
      const result = await analyzeImage(imagePreview, {
        imageWidth: imageRef.current?.naturalWidth || 512,
        imageHeight: imageRef.current?.naturalHeight || 512,
        onProgress: (progress) => {
          setAnalysisProgress(progress)
        }
      })

      setAnalysisResult(result)

      const historyItem = {
        id: result.analysisId,
        name: image.name,
        timestamp: new Date(),
        result: result,
        imagePreview: imagePreview
      }
      setHistory(prev => [historyItem, ...prev])
      setSelectedHistoryId(result.analysisId)
    } catch (error) {
      console.error('Analysis failed:', error)
      alert('Analysis failed. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }, [image, imagePreview])

  const loadHistoryItem = useCallback((item) => {
    setImagePreview(item.imagePreview)
    setAnalysisResult(item.result)
    setSelectedHistoryId(item.id)
    setZoom(1)
  }, [])

  const loadSampleImage = useCallback(async () => {
    try {
      const response = await fetch('/sample-scan.png')
      const blob = await response.blob()
      const file = new File([blob], 'sample-brain-scan.png', { type: 'image/png' })
      handleFileSelect(file)
    } catch (error) {
      console.error('Failed to load sample:', error)
    }
  }, [handleFileSelect])

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3))
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5))
  const handleZoomReset = () => setZoom(1)

  const getRiskColor = (level) => {
    switch (level) {
      case 'Normal':
      case 'Low': return '#10b981'
      case 'Moderate': return '#ffd000'
      case 'High': return '#f97316'
      case 'Critical': return '#ef4444'
      default: return '#10b981'
    }
  }

  return (
    <div className="app-container">
      <div className="bg-pattern" />

      {/* Header */}
      <header className="app-header">
        <div className="app-logo">
          <div className="app-logo-icon">
            <BrainIcon />
          </div>
          <div className="app-logo-content">
            <h1 className="app-logo-text">
              Neuro<span>Scan</span> AI
            </h1>
            <span className="app-tagline">Brain Aneurysm Detection</span>
          </div>
          <span className="app-version">v2.1.0</span>
        </div>
        <nav className="app-header-nav">
          <button className="btn btn-ghost" onClick={loadSampleImage}>
            🧠 Load Sample
          </button>
          <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
            📁 Open File
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleInputChange}
            style={{ display: 'none' }}
          />
        </nav>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {/* History Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <h2 className="sidebar-title">📋 Analysis History</h2>
          </div>
          <div className="sidebar-content">
            {history.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <img src="/brain-hero.png" alt="Brain" className="empty-brain-image" />
                </div>
                <p className="empty-state-text">No scans analyzed yet.<br />Upload a brain scan to begin.</p>
              </div>
            ) : (
              history.map(item => (
                <div
                  key={item.id}
                  className={`history-item ${selectedHistoryId === item.id ? 'active' : ''}`}
                  onClick={() => loadHistoryItem(item)}
                  style={{ '--item-color': getRiskColor(item.result.summary.overallRisk.level) }}
                >
                  <div className="history-item-header">
                    <div
                      className="history-item-icon"
                      style={{ backgroundColor: getRiskColor(item.result.summary.overallRisk.level) }}
                    />
                    <span className="history-item-time">
                      {item.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="history-item-name">{item.name}</div>
                  <div className="history-item-meta">
                    <span
                      className="history-item-badge"
                      style={{
                        backgroundColor: getRiskColor(item.result.summary.overallRisk.level) + '20',
                        color: getRiskColor(item.result.summary.overallRisk.level)
                      }}
                    >
                      {item.result.summary.overallRisk.level}
                    </span>
                    <span className="history-item-badge secondary">
                      {item.result.summary.totalDetections} findings
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Image Viewer */}
        <div className="viewer-container">
          {imagePreview && (
            <div className="viewer-toolbar">
              <div className="toolbar-group">
                <button className="btn btn-icon" onClick={handleZoomOut} title="Zoom Out">➖</button>
                <span className="zoom-display">{Math.round(zoom * 100)}%</span>
                <button className="btn btn-icon" onClick={handleZoomIn} title="Zoom In">➕</button>
                <button className="btn btn-icon" onClick={handleZoomReset} title="Reset">↺</button>
              </div>
              {!analysisResult && !isAnalyzing && (
                <button className="btn btn-primary btn-analyze" onClick={handleAnalyze}>
                  <ScanIcon /> Analyze Scan
                </button>
              )}
              {analysisResult && (
                <div className="toolbar-status">
                  <span className="status-dot" style={{ backgroundColor: getRiskColor(analysisResult.summary.overallRisk.level) }} />
                  Analysis Complete
                </div>
              )}
            </div>
          )}

          <div className="viewer-main">
            {!imagePreview ? (
              <div className="upload-section">
                <div className="hero-image-container">
                  <img src="/brain-hero.png" alt="Brain Visualization" className="hero-image" />
                </div>

                <div
                  className={`upload-zone ${isDragOver ? 'drag-over' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="upload-icon">
                    <UploadIcon />
                  </div>
                  <h3 className="upload-title">Upload Brain Scan</h3>
                  <p className="upload-subtitle">
                    Drag and drop your MRI or CT scan image,<br />
                    or click to browse files
                  </p>
                  <div className="upload-formats">
                    <span className="format-badge">PNG</span>
                    <span className="format-badge">JPG</span>
                    <span className="format-badge">JPEG</span>
                    <span className="format-badge">DICOM</span>
                  </div>
                </div>

                <div className="features-grid">
                  <div className="feature-card">
                    <div className="feature-icon">🎯</div>
                    <h4>High Accuracy</h4>
                    <p>94.7% detection accuracy</p>
                  </div>
                  <div className="feature-card">
                    <div className="feature-icon">⚡</div>
                    <h4>Fast Analysis</h4>
                    <p>Results in seconds</p>
                  </div>
                  <div className="feature-card">
                    <div className="feature-icon">🔒</div>
                    <h4>Secure</h4>
                    <p>Local processing only</p>
                  </div>
                </div>

                {/* Why Early Detection Matters */}
                <div className="importance-section">
                  <h3 className="importance-title">💡 Why Early Detection Matters</h3>
                  <div className="importance-stats">
                    <div className="importance-stat">
                      <span className="stat-value">6M+</span>
                      <span className="stat-desc">People have unruptured aneurysms</span>
                    </div>
                    <div className="importance-stat danger">
                      <span className="stat-value">50%</span>
                      <span className="stat-desc">Fatal if ruptured without treatment</span>
                    </div>
                    <div className="importance-stat success">
                      <span className="stat-value">85%</span>
                      <span className="stat-desc">Survival with early detection</span>
                    </div>
                  </div>
                  <div className="importance-points">
                    <div className="importance-point">
                      <span>🩺</span>
                      <div><strong>Silent Threat</strong> - Most show no symptoms until rupture</div>
                    </div>
                    <div className="importance-point">
                      <span>⏰</span>
                      <div><strong>Time Critical</strong> - Early detection enables preventive treatment</div>
                    </div>
                    <div className="importance-point">
                      <span>🧬</span>
                      <div><strong>Risk Factors</strong> - Family history, hypertension, smoking</div>
                    </div>
                    <div className="importance-point">
                      <span>🤖</span>
                      <div><strong>AI Detection</strong> - Catches subtle abnormalities humans miss</div>
                    </div>
                  </div>
                  <div className="medical-disclaimer">
                    ⚕️ For educational purposes only. Always consult healthcare professionals.
                  </div>
                </div>
              </div>
            ) : (
              <div className="image-canvas-container" style={{ transform: `scale(${zoom})` }}>
                <img
                  ref={imageRef}
                  src={imagePreview}
                  alt="Brain Scan"
                  className="image-canvas"
                />
                {analysisResult && analysisResult.detections.length > 0 && (
                  <div className="detection-overlay">
                    {analysisResult.detections.map((detection, index) => (
                      <div
                        key={detection.id}
                        className="detection-box"
                        style={{
                          left: `${(detection.boundingBox.x / (imageRef.current?.naturalWidth || 512)) * 100}%`,
                          top: `${(detection.boundingBox.y / (imageRef.current?.naturalHeight || 512)) * 100}%`,
                          width: `${(detection.boundingBox.width / (imageRef.current?.naturalWidth || 512)) * 100}%`,
                          height: `${(detection.boundingBox.height / (imageRef.current?.naturalHeight || 512)) * 100}%`,
                          borderColor: detection.ruptureRisk.color,
                          '--detection-color': detection.ruptureRisk.color
                        }}
                      >
                        <div className="detection-label" style={{ backgroundColor: detection.ruptureRisk.color }}>
                          #{index + 1} {detection.type} • {detection.confidencePercent}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {isAnalyzing && (
              <div className="analyzing-overlay">
                <div className="analyzing-brain">
                  <img src="/brain-hero.png" alt="Analyzing" className="analyzing-brain-image" />
                </div>
                <div className="analyzing-spinner" />
                <div className="analyzing-text">Analyzing Brain Scan...</div>
                <div className="analyzing-stage">{analysisProgress.stage}</div>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${analysisProgress.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <aside className="results-panel">
          <div className="results-header">
            <h2 className="results-title">📊 Analysis Results</h2>
          </div>
          <div className="results-content">
            {!analysisResult ? (
              <div className="empty-state">
                <div className="empty-state-icon">🔬</div>
                <p className="empty-state-text">
                  Upload a brain scan and click<br />
                  <strong>"Analyze Scan"</strong> to begin
                </p>
              </div>
            ) : (
              <>
                <div
                  className="risk-score-card"
                  style={{ '--risk-color': getRiskColor(analysisResult.summary.overallRisk.level) }}
                >
                  <div className="risk-score-label">Overall Risk Assessment</div>
                  <div className="risk-score-value">
                    {Math.round(analysisResult.summary.overallRisk.score)}%
                  </div>
                  <div className="risk-score-level">
                    {analysisResult.summary.overallRisk.level} Risk
                  </div>
                  <div className="risk-score-bar">
                    <div
                      className="risk-score-bar-fill"
                      style={{ width: `${analysisResult.summary.overallRisk.score}%` }}
                    />
                  </div>
                </div>

                {analysisResult.detections.length === 0 ? (
                  <div className="no-findings">
                    <div className="no-findings-icon">
                      <CheckIcon />
                    </div>
                    <div className="no-findings-title">No Abnormalities Detected</div>
                    <p className="no-findings-text">
                      Scan appears normal. Continue with routine monitoring.
                    </p>
                  </div>
                ) : (
                  <>
                    <h3 className="section-title">
                      ⚠️ Detected Anomalies ({analysisResult.detections.length})
                    </h3>
                    {analysisResult.detections.map((detection, index) => (
                      <div
                        key={detection.id}
                        className="detection-card"
                        style={{ '--card-color': detection.ruptureRisk.color }}
                      >
                        <div className="detection-card-header">
                          <span className="detection-card-type">
                            #{index + 1} {detection.type}
                          </span>
                          <span className="detection-card-confidence">
                            {detection.confidencePercent}%
                          </span>
                        </div>
                        <div className="detection-card-location">
                          📍 {detection.location}
                        </div>
                        <div className="detection-card-stats">
                          <div className="detection-stat">
                            <div className="detection-stat-label">Size</div>
                            <div className="detection-stat-value">{detection.sizeMm} mm</div>
                          </div>
                          <div className="detection-stat">
                            <div className="detection-stat-label">Rupture Risk</div>
                            <div className="detection-stat-value" style={{ color: detection.ruptureRisk.color }}>
                              {detection.ruptureRisk.level}
                            </div>
                          </div>
                          <div className="detection-stat">
                            <div className="detection-stat-label">Neck Width</div>
                            <div className="detection-stat-value">{detection.neckWidthMm} mm</div>
                          </div>
                          <div className="detection-stat">
                            <div className="detection-stat-label">Urgency</div>
                            <div className="detection-stat-value">{detection.recommendation.urgency}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                <div className="model-info">
                  <div className="model-info-title">🤖 AI Model Information</div>
                  <div className="model-info-row">
                    <span>Model</span>
                    <span>{analysisResult.modelInfo.name}</span>
                  </div>
                  <div className="model-info-row">
                    <span>Version</span>
                    <span>{analysisResult.modelInfo.version}</span>
                  </div>
                  <div className="model-info-row">
                    <span>Accuracy</span>
                    <span>{analysisResult.modelInfo.accuracy}</span>
                  </div>
                  <div className="model-info-row">
                    <span>Modality</span>
                    <span>{analysisResult.imageInfo.modality}</span>
                  </div>
                  <div className="model-info-row">
                    <span>Processing</span>
                    <span>{(analysisResult.summary.processingTimeMs / 1000).toFixed(1)}s</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>
      </main>
    </div>
  )
}

export default App
