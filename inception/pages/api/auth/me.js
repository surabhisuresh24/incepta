import { getTokenFromReq, verifyToken } from '../../../lib/auth'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET'])
    res.status(405).end(`Method ${req.method} Not Allowed`)
    return
  }
  const token = getTokenFromReq(req)
  const ok = verifyToken(token)
  res.status(200).json({ authenticated: !!ok })
}
