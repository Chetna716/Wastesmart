import { useState } from 'react'
import './App.css'
import Navbar from './Navbar'
import ScanImage from './ScanImage'
import Profile from './Profile'

function App() {
  const [showScanner, setShowScanner] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  return (
    <div className="hero">
      <Navbar />
      <div className="hero-center">
        <h1 className="center-title">Recycle. Record. Reward.</h1>
        <p className="center-subtitle">Turn your eco-friendly actions into rewards</p>
        <button className="center-button" onClick={() => setShowScanner(true)}>Get started</button>
      </div>
      <div className="hero-capsule">
        <button className="capsule-item">How it works</button>
        <button className="capsule-item" onClick={() => setShowScanner(true)}>Scan</button>
        <button className="capsule-item">Rewards</button>
        <button className="capsule-item" onClick={() => setShowProfile(true)}>Profile</button>
      </div>
      {showScanner && (
        <div className="scanner-overlay" role="dialog" aria-modal="true">
          <div className="scanner-card">
            <ScanImage onClose={() => setShowScanner(false)} />
          </div>
        </div>
      )}
      {showProfile && (
        <div className="scanner-overlay" role="dialog" aria-modal="true">
          <div className="scanner-card">
            <Profile onClose={() => setShowProfile(false)} />
          </div>
        </div>
      )}
    </div>
  )
}

export default App
