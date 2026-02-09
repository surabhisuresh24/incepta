import { getTokenFromReq } from '../../../lib/auth'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    res.status(405).end(`Method ${req.method} Not Allowed`)
    return
  }
  // Clear cookie
  res.setHeader('Set-Cookie', 'incepta_admin=; Path=/; HttpOnly; Max-Age=0; SameSite=Strict')
  res.status(200).json({ ok: true })
}
