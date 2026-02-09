import crypto from 'crypto'

const ADMIN_USER = 'AdminIncepta'
const ADMIN_PASS = 'INcepta2026'
const SECRET = process.env.ADMIN_SECRET || 'incepta_secret_change_this'

function createToken(username) {
  const payload = JSON.stringify({ u: username, exp: Date.now() + 1000 * 60 * 60 * 6 }) // 6 hours
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex')
  const token = Buffer.from(payload).toString('base64') + '.' + sig
  return token
}

function verifyToken(token) {
  if (!token) return false
  const parts = String(token).split('.')
  if (parts.length !== 2) return false
  const payloadB64 = parts[0]
  const sig = parts[1]
  let payloadStr
  try {
    payloadStr = Buffer.from(payloadB64, 'base64').toString('utf8')
  } catch (err) {
    return false
  }
  const expected = crypto.createHmac('sha256', SECRET).update(payloadStr).digest('hex')
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false
  } catch (err) {
    return false
  }
  let payload
  try {
    payload = JSON.parse(payloadStr)
  } catch (err) {
    return false
  }
  if (!payload.u || payload.u !== ADMIN_USER) return false
  if (!payload.exp || Date.now() > payload.exp) return false
  return true
}

function getTokenFromReq(req) {
  const cookie = req.headers?.cookie || ''
  const parts = cookie.split(';').map(s => s.trim())
  const pair = parts.find(p => p.startsWith('incepta_admin='))
  if (!pair) return null
  const token = pair.split('=')[1]
  return decodeURIComponent(token || '')
}

export { ADMIN_USER, ADMIN_PASS, createToken, verifyToken, getTokenFromReq }
