import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'vedit-studio-dev-secret-change-in-production-2026'

export function signToken(user) {
  return jwt.sign(
    { id: user.id, editorId: user.editor_id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET)
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' })
  }
  try {
    const payload = verifyToken(token)
    req.user = payload
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token.' })
  }
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (token) {
    try {
      req.user = verifyToken(token)
    } catch {
      req.user = null
    }
  }
  next()
}
