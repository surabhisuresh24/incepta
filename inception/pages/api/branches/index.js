import { getAllSorted, addBranch } from '../../../lib/data'
import { getTokenFromReq, verifyToken } from '../../../lib/auth'

export default function handler(req, res) {
  // ✅ prevent browser/Vercel edge caching (fixes 304 Not Modified issue)
  res.setHeader(
    'Cache-Control',
    'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0'
  )
  res.setHeader('Pragma', 'no-cache')
  res.setHeader('Expires', '0')
  // Some proxies/CDNs respect this
  res.setHeader('Surrogate-Control', 'no-store')

  if (req.method === 'GET') {
    try {
      return res.status(200).json(getAllSorted())
    } catch (err) {
      return res.status(500).json({ error: err.message })
    }
  }

  if (req.method === 'POST') {
    // require admin auth
    const token = getTokenFromReq(req)
    if (!verifyToken(token)) {
      return res.status(401).json({ error: 'unauthorized' })
    }

    const { name, score } = req.body || {}
    if (!name) {
      return res.status(400).json({ error: 'name is required' })
    }

    try {
      const b = addBranch(name.toUpperCase(), Number(score) || 0)
      return res.status(201).json(b)
    } catch (err) {
      return res.status(400).json({ error: err.message })
    }
  }

  res.setHeader('Allow', ['GET', 'POST'])
  return res.status(405).end(`Method ${req.method} Not Allowed`)
}
