import { createToken, ADMIN_USER, ADMIN_PASS } from '../../../lib/auth'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    res.status(405).end(`Method ${req.method} Not Allowed`)
    return
  }

  const { username, password } = req.body || {}
  if (!username || !password) {
    res.status(400).json({ error: 'username and password required' })
    return
  }

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = createToken(username)
    // set HttpOnly cookie
    const cookie = `incepta_admin=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${60 * 60 * 6}`
    res.setHeader('Set-Cookie', cookie)
    res.status(200).json({ authenticated: true })
    return
  }

  res.status(401).json({ authenticated: false, error: 'invalid credentials' })
}
