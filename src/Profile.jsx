import { useEffect, useState } from 'react'
import './Profile.css'

const defaultProfile = {
  name: '',
  email: '',
  location: '',
  wallet: '',
}

const Profile = ({ onClose }) => {
  const [profile, setProfile] = useState(defaultProfile)
  const [saved, setSaved] = useState(false)
  const [stats, setStats] = useState({ scans: 0, records: 0, tokens: 0 })

  useEffect(() => {
    try {
      const raw = localStorage.getItem('ws_profile')
      if (raw) setProfile({ ...defaultProfile, ...JSON.parse(raw) })
    } catch {}
    try {
      const scans = parseInt(localStorage.getItem('ws_stats_scans') || '0', 10)
      const records = parseInt(localStorage.getItem('ws_stats_records') || '0', 10)
      const tokens = parseInt(localStorage.getItem('ws_stats_tokens') || '0', 10)
      setStats({ scans, records, tokens })
    } catch {}
  }, [])

  const saveProfile = () => {
    localStorage.setItem('ws_profile', JSON.stringify(profile))
    setSaved(true)
    setTimeout(() => setSaved(false), 1200)
  }

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask not detected.')
      return
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const wallet = accounts?.[0] || ''
      setProfile(p => ({ ...p, wallet }))
      localStorage.setItem('ws_profile', JSON.stringify({ ...profile, wallet }))
    } catch (e) {
      console.error(e)
      alert('Failed to connect wallet')
    }
  }

  return (
    <div className="profile-wrap">
      <div className="profile-header">
        <h2>Your Profile</h2>
        <button className="close-btn" onClick={onClose}>Close</button>
      </div>

      <div className="profile-body">
        <div className="profile-left">
          <div className="avatar">
            <span>{(profile.name || 'U').slice(0,1).toUpperCase()}</span>
          </div>
          <div className="stats">
            <div className="stat"><strong>{stats.scans}</strong><span>Total Scans</span></div>
            <div className="stat"><strong>{stats.records}</strong><span>Verified Records</span></div>
            <div className="stat"><strong>{stats.tokens}</strong><span>Green Tokens</span></div>
          </div>
        </div>

        <div className="profile-form">
          <label>
            <span>Name</span>
            <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
          </label>
          <label>
            <span>Email</span>
            <input type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
          </label>
          <label>
            <span>Location</span>
            <input value={profile.location} onChange={e => setProfile(p => ({ ...p, location: e.target.value }))} />
          </label>
          <label>
            <span>Wallet</span>
            <div className="wallet-row">
              <input value={profile.wallet} readOnly placeholder="Connect MetaMask" />
              <button className="wallet-btn" onClick={connectWallet}>Connect</button>
            </div>
          </label>
          <div className="form-actions">
            <button className="save-btn" onClick={saveProfile}>Save</button>
            {saved && <span className="saved">Saved!</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile