import { useEffect, useState } from 'react'



export default function Home() {
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(true)

  async function fetchList() {
    setLoading(true)
    const res = await fetch('/api/branches')
    const data = await res.json()
    setBranches(data)
    setLoading(false)
  }

  useEffect(() => {
    let mounted = true
    let prev = ''
    async function poll() {
      try {
        const res = await fetch('/api/branches')
        if (!mounted) return
        const data = await res.json()
        const s = JSON.stringify(data)
        // only update state if response changed to avoid flicker
        if (s !== prev) {
          prev = s
          setBranches(data)
        }
        setLoading(false)
      } catch (err) {
        // ignore transient errors
      }
    }

    // initial load
    poll()
    // poll every 4 seconds
    const id = setInterval(poll, 4000)
    return () => { mounted = false; clearInterval(id) }
  }, [])

  return (
    <div className="homeWrapper">
      <div className="leaderboardContainer">
        <div className="leaderboardHeader">
          <img src="/incepta.png" alt="Incepta 2026" className="headerLogo" />
          <div className="leaderboardTitle">LEADERBOARD</div>

        </div>

        <a href="/admin" className="adminLinkTop">⚙️</a>

        <div className="leaderboardMain">

          {loading && <div className="loadingMsg">Loading...</div>}

          {!loading && branches.length === 0 && (
            <div className="emptyMsg">No branches added yet.</div>
          )}

          {(() => {
            // compute competition ranks so ties share the same display rank and crown
            const items = []
            let lastScore = null
            let displayRank = 0
            for (const b of branches) {
              if (lastScore === null) {
                displayRank = 1
              } else if (b.score !== lastScore) {
                displayRank = displayRank + 1
              }
              items.push({ ...b, displayRank })
              lastScore = b.score
            }

            return items.map((b) => {
              const rankClass = `rank-${b.displayRank > 6 ? 'other' : b.displayRank}`

              // Only top 3 get crowns? Reference image has crown for at least 1,2,3.
              let crownIcon = null
              if (b.displayRank <= 3) crownIcon = 'white' // default white crown icon
              if (b.displayRank === 1) crownIcon = 'gold' // or specific
              if (b.displayRank === 3) crownIcon = 'bronze'

              // Actually searching for crown icon in public/crowns
              // assuming existing structure has crowns/gold.svg etc.

              // Branch color logic
              const getBranchColor = (name) => {
                const n = name.toUpperCase()
                if (n.includes('KOCHI')) return 'yellow'
                if (n.includes('CALICUT')) return 'blue'
                if (n.includes('THRISSUR')) return 'maroon'
                if (n.includes('TRIVANDRUM')) return 'red'
                if (n.includes('KOTTAYAM')) return 'seagreen'
                if (n.includes('KANNUR')) return 'beige'
                return '#ffd54f' // default
              }

              const branchColor = getBranchColor(b.name)

              return (
                <div className={`leaderboardCard ${rankClass}`} key={b.id}>
                  <div className="cardRank">
                    {b.displayRank}
                  </div>

                  {/* Vertical bar with branch color */}
                  <div className="cardDivider" style={{ backgroundColor: branchColor }}></div>

                  <div className="cardInfo">
                    <div className="cardName">{b.name}</div>
                  </div>

                  <div className="cardRight">
                    {crownIcon && (
                      <img className="cardCrown" src={`/crowns/${crownIcon}.svg`} alt="crown" />
                    )}
                    <div className="cardScore">{b.score}</div>
                  </div>
                </div>
              )
            })
          })()}
        </div>

        <div className="footer">
          <img src="/lakshya.png" alt="Lakshya Logo" className="footerLogo" />
        </div>
      </div>
    </div>
  )
}
