import { useEffect, useRef, useState } from 'react'
import './ScanImage.css'

const recyclableKeywords = ['plastic', 'paper', 'bottle', 'can', 'glass', 'metal', 'cardboard', 'recycle', 'tin', 'aluminum']

function demoClassify(file) {
  const name = (file?.name || '').toLowerCase()
  const keywordHit = recyclableKeywords.some(k => name.includes(k))
  // Produce a pseudo-confidence based on name length as a deterministic placeholder
  const base = Math.min(0.95, Math.max(0.35, (name.length % 10) / 10))
  const confidence = keywordHit ? Math.max(0.7, base) : Math.min(0.65, base)
  const label = keywordHit ? 'Recyclable' : 'Not sure / Possibly non-recyclable'
  return { label, confidence }
}

const ScanImage = ({ onClose }) => {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [result, setResult] = useState(null)
  const [isScanning, setIsScanning] = useState(false)
  const [account, setAccount] = useState('')
  const dropRef = useRef(null)

  useEffect(() => {
    const el = dropRef.current
    if (!el) return
    const preventDefaults = (e) => { e.preventDefault(); e.stopPropagation() }
    const onDrop = (e) => {
      const f = e.dataTransfer?.files?.[0]
      if (f) handleFile(f)
    }
    const events = ['dragenter','dragover','dragleave','drop']
    events.forEach(ev => el.addEventListener(ev, preventDefaults))
    el.addEventListener('drop', onDrop)
    return () => {
      events.forEach(ev => el.removeEventListener(ev, preventDefaults))
      el.removeEventListener('drop', onDrop)
    }
  }, [])

  const handleFile = (f) => {
    setFile(f)
    setResult(null)
    const url = URL.createObjectURL(f)
    setPreviewUrl(url)
  }

  const onInputChange = (e) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  const classifyImage = async () => {
    if (!file) return
    setIsScanning(true)
    setResult(null)
    // Simulate async model inference; replace with real TF.js or API later
    await new Promise(r => setTimeout(r, 900))
    const r = demoClassify(file)
    setResult(r)
    setIsScanning(false)
    try {
      const scans = parseInt(localStorage.getItem('ws_stats_scans') || '0', 10)
      localStorage.setItem('ws_stats_scans', String(scans + 1))
    } catch {}
  }

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask not detected. Please install MetaMask to continue.')
      return
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      setAccount(accounts?.[0] || '')
    } catch (err) {
      console.error(err)
      alert('Failed to connect wallet')
    }
  }

  const canRecord = !!result && result.label === 'Recyclable' && result.confidence >= 0.7 && !!account

  const recordOnChain = async () => {
    // Placeholder: In a real implementation, call your contract with ethers.js
    // using contract address + ABI and send a transaction recording this action.
    alert('Demo: Recording verified recycling on Ethereum (stubbed).')
    try {
      const records = parseInt(localStorage.getItem('ws_stats_records') || '0', 10)
      const tokens = parseInt(localStorage.getItem('ws_stats_tokens') || '0', 10)
      localStorage.setItem('ws_stats_records', String(records + 1))
      localStorage.setItem('ws_stats_tokens', String(tokens + 10))
    } catch {}
  }

  return (
    <div className="scan-wrap">
      <div className="scan-header">
        <h2>Scan Your Recycling</h2>
        <button className="close-btn" onClick={onClose}>Close</button>
      </div>

      <div className="wallet-row">
        {account ? (
          <span className="wallet-status">Connected: {account.slice(0,6)}...{account.slice(-4)}</span>
        ) : (
          <button className="wallet-btn" onClick={connectWallet}>Connect MetaMask</button>
        )}
      </div>

      <div ref={dropRef} className="drop-zone" aria-label="Upload or drop an image">
        {previewUrl ? (
          <img src={previewUrl} alt="Preview" className="preview-img" />
        ) : (
          <div className="drop-cta">
            <p>Drag & drop an image here</p>
            <span>or</span>
            <label className="file-label">
              <input type="file" accept="image/*" onChange={onInputChange} capture="environment" />
              Choose a photo
            </label>
          </div>
        )}
      </div>

      <div className="actions-row">
        <button className="scan-btn" disabled={!file || isScanning} onClick={classifyImage}>
          {isScanning ? 'Scanning…' : 'Scan Image'}
        </button>
        <button className="record-btn" disabled={!canRecord} onClick={recordOnChain}>
          Record on Ethereum
        </button>
      </div>

      <div className="result-row">
        {result && (
          <div className={`result-card ${result.label === 'Recyclable' && result.confidence >= 0.7 ? 'ok' : 'maybe'}`}>
            <strong>{result.label}</strong>
            <span>Confidence: {(result.confidence * 100).toFixed(0)}%</span>
            {result.label !== 'Recyclable' && (
              <em className="hint">Demo model: try a photo with bottles, cans, paper, or plastic.</em>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ScanImage