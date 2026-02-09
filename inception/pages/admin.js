import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function Admin() {
  const router = useRouter()
  const [branches, setBranches] = useState([])
  const [tab, setTab] = useState('branch')
  const [newBranchName, setNewBranchName] = useState('')
  const [selectedBranchId, setSelectedBranchId] = useState('')
  const [scoreValue, setScoreValue] = useState('')
  const [loading, setLoading] = useState(false)

  // auth state
  const [authChecked, setAuthChecked] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [loginUser, setLoginUser] = useState('')
  const [loginPass, setLoginPass] = useState('')

  // Check auth and fetch branches on mount
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/auth/me')
        const j = await r.json()
        setAuthenticated(!!j.authenticated)
      } catch (err) {
        setAuthenticated(false)
      } finally {
        setAuthChecked(true)
        fetchBranches()
      }
    })()
  }, [])

  async function fetchBranches() {
    setLoading(true)
    const res = await fetch('/api/branches', { credentials: 'same-origin' })
    const data = await res.json()
    setBranches(data)
    setLoading(false)
  }

  async function login() {
    if (!loginUser || !loginPass) {
      alert('Please enter username and password')
      return
    }
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: loginUser, password: loginPass })
    })
    const j = await res.json()
    if (res.ok && j.authenticated) {
      setAuthenticated(true)
      setLoginPass('')
      setLoginUser('')
      fetchBranches()
      alert('Logged in')
    } else {
      alert('Login failed')
    }
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setAuthenticated(false)
    alert('Logged out')
  }

  async function logoutAndGoHome() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }


  async function addBranch() {
    if (!newBranchName.trim()) {
      alert('Branch name is required')
      return
    }
    const res = await fetch('/api/branches', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: newBranchName, score: 0 })
    })
    if (res.ok) {
      setNewBranchName('')
      fetchBranches()
      alert('Branch added successfully')
    } else if (res.status === 401) {
      alert('Unauthorized — please login')
    } else {
      alert('Failed to add branch')
    }
  }

  async function deleteBranch(id) {
    if (!confirm('Are you sure you want to delete this branch?')) {
      return
    }
    const res = await fetch(`/api/branches/${id}`, {
      method: 'DELETE',
      credentials: 'same-origin'
    })
    if (res.ok) {
      const updated = await res.json()
      setBranches(updated)
      alert('Branch deleted successfully')
    } else {
      alert('Failed to delete branch')
    }
  }

  async function addScore() {
    if (!selectedBranchId) {
      alert('Please select a branch')
      return
    }
    if (scoreValue === '' || scoreValue === null) {
      alert('Please enter a valid score')
      return
    }
    const branchId = parseInt(selectedBranchId, 10)
    const scoreNum = Number(scoreValue)
    if (isNaN(scoreNum) || scoreNum < 0) {
      alert('Please enter a valid score (must be a positive number)')
      return
    }
    const res = await fetch(`/api/branches/${branchId}`, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ score: scoreNum })
    })
    const data = await res.json()
    if (res.ok) {
      setScoreValue('')
      setBranches(data)
      alert('Score updated successfully')
    } else {
      alert(`Failed to update score: ${data.error || 'Unknown error'}`)
    }
  }

  return (
    <div className="adminWrapper">
      <div className="adminPanel">
      <div className="adminHeader">
        <div>
          <h1 className="adminTitle">ADMIN PANEL</h1>
          <a href="#" className="backLink" onClick={(e) => { e.preventDefault(); logoutAndGoHome() }}>
            ← Back to Leaderboard
          </a>
        </div>
      </div>

      { !authChecked ? (
        <div style={{padding:12,opacity:0.8}}>Checking authentication...</div>
      ) : !authenticated ? (
        <div className="tabContainer" style={{alignItems:'center',gap:12}}>
          <div style={{flex:1}}>
            <input className="formInput" placeholder="Username" value={loginUser} onChange={(e)=>setLoginUser(e.target.value)} />
          </div>
          <div style={{flex:1}}>
            <input className="formInput" placeholder="Password" type="password" value={loginPass} onChange={(e)=>setLoginPass(e.target.value)} />
          </div>
          <div>
            <button className="submitBtn" onClick={login}>Log In</button>
          </div>
        </div>
      ) : (
        <>
          <div style={{display:'flex',justifyContent:'flex-end',gap:12,marginBottom:12}}>
            <button className="deleteBtn" onClick={logout}>Logout</button>
          </div>

          <div className="tabContainer">
            <button
              className={`tab ${tab === 'branch' ? 'active' : ''}`}
              onClick={() => setTab('branch')}
            >
              Add Branch
            </button>
            <button
              className={`tab ${tab === 'score' ? 'active' : ''}`}
              onClick={() => setTab('score')}
            >
              Manage Scores
            </button>
          </div>
        </>
      )}

      {tab === 'branch' && authenticated && (
        <div className="tabContent">
          <div className="formGroup">
            <label>Branch Name</label>
            <input
              type="text"
              className="formInput"
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              placeholder="Enter branch name (e.g., TRIVANDRUM)"
            />
          </div>
          <button className="submitBtn" onClick={addBranch}>
            Add Branch
          </button>

          <div className="branchList">
            <h3>Added Branches</h3>
            {branches.length === 0 && <div className="small">No branches added yet</div>}
            {branches.map((b) => (
              <div className="branchItem" key={b.id}>
                <div>
                  <span className="branchName">{b.name}</span>
                  <span className="branchId">ID: {b.id}</span>
                </div>
                <button className="deleteBtn" onClick={() => deleteBranch(b.id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'score' && authenticated && (
        <div className="tabContent">
          <div className="formGroup">
            <label>Select Branch</label>
            <select
              className="formInput"
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
            >
              <option value="">-- Choose a branch --</option>
              {branches.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="formGroup">
            <label>Score</label>
            <input
              type="number"
              className="formInput"
              value={scoreValue}
              onChange={(e) => setScoreValue(e.target.value)}
              placeholder="Enter score"
            />
          </div>

          <button className="submitBtn" onClick={addScore}>
            Add Score
          </button>

          <div className="leaderboardPreview">
            <h3>Live Leaderboard</h3>
            {loading && <div className="small">Loading...</div>}
            {branches.map((b, idx) => (
              <div className="previewCard" key={b.id}>
                <div className="previewLeft">
                  <div className="previewRank">{idx + 1}</div>
                  <div>
                    <div className="previewName">{b.name}</div>
                  </div>
                </div>
                <div className="previewScore">{b.score}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  )
}
