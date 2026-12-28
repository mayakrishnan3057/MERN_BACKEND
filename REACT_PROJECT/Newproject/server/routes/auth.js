import express from 'express'
import bcrypt from 'bcryptjs'
import { db, generateUniqueEditorId, formatUser } from '../db.js'
import { signToken, requireAuth } from '../middleware/auth.js'

const router = express.Router()

const AVATAR_COLORS = ['#8B5CF6', '#06B6D4', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#6366F1']

router.post('/register', (req, res) => {
  try {
    const { name, email, password, role = 'editor', specialty = 'Cinematic', location = '' } = req.body || {}
    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' })
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' })
    }

    const cleanEmail = email.trim().toLowerCase()
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail)
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' })
    }

    const validRole = role === 'client' ? 'client' : 'editor'
    const editorId = generateUniqueEditorId()
    const passwordHash = bcrypt.hashSync(password, 10)
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
    const defaultHeadline =
      validRole === 'editor'
        ? `${specialty} Video Editor on VEDIT STUDIO`
        : 'Creator / Client looking for talented video editors'

    const result = db.prepare(`
      INSERT INTO users (
        editor_id, name, email, password_hash, role, specialty, headline, location,
        avatar_color, hourly_rate, availability, skills, software, packages
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', ?, ?, ?)
    `).run(
      editorId,
      name.trim(),
      cleanEmail,
      passwordHash,
      validRole,
      specialty,
      defaultHeadline,
      location.trim(),
      avatarColor,
      validRole === 'editor' ? 45 : 0,
      JSON.stringify(validRole === 'editor' ? [specialty, 'Reference Style Match'] : ['Creative Briefs']),
      JSON.stringify(['VEDIT Studio']),
      JSON.stringify(
        validRole === 'editor'
          ? [{ name: 'Starter Edit', price: 85, delivery: '48 hrs', revisions: 2, details: 'Up to 60s polished edit with color grade & captions' }]
          : []
      )
    )

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid)
    const token = signToken(userRow)
    res.status(201).json({ token, user: formatUser(userRow, { includeEmail: true }) })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ error: 'Failed to create account.' })
  }
})

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' })
    }
    const cleanEmail = email.trim().toLowerCase()
    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail)
    if (!userRow || !bcrypt.compareSync(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }
    const token = signToken(userRow)
    res.json({ token, user: formatUser(userRow, { includeEmail: true }) })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Failed to sign in.' })
  }
})

router.get('/me', requireAuth, (req, res) => {
  const row = db.prepare(`
    SELECT u.*,
      (SELECT AVG(r.rating) FROM reviews r WHERE r.editor_id = u.id) as avg_rating,
      (SELECT COUNT(*) FROM reviews r WHERE r.editor_id = u.id) as review_count,
      (SELECT COUNT(*) FROM videos v WHERE v.user_id = u.id) as video_count,
      (SELECT COALESCE(SUM(v.views), 0) FROM videos v WHERE v.user_id = u.id) as total_views,
      (SELECT COUNT(*) FROM follows f WHERE f.following_id = u.id) as follower_count
    FROM users u WHERE u.id = ?
  `).get(req.user.id)

  if (!row) return res.status(404).json({ error: 'User not found.' })

  const unreadMessages = db.prepare(`
    SELECT COUNT(*) as c FROM messages m
    JOIN conversations conv ON conv.id = m.conversation_id
    WHERE (conv.user1_id = ? OR conv.user2_id = ?)
      AND m.sender_id != ?
      AND m.read_at IS NULL
  `).get(req.user.id, req.user.id, req.user.id).c

  const projectCount = db.prepare('SELECT COUNT(*) as c FROM projects WHERE user_id = ?').get(req.user.id).c

  res.json({
    user: {
      ...formatUser(row, { includeEmail: true }),
      unreadMessages,
      projectCount,
    },
  })
})

router.put('/me', requireAuth, (req, res) => {
  try {
    const {
      name,
      role,
      specialty,
      headline,
      bio,
      location,
      avatarColor,
      hourlyRate,
      turnaround,
      availability,
      skills,
      software,
      packages,
    } = req.body || {}

    const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)
    if (!current) return res.status(404).json({ error: 'User not found.' })

    db.prepare(`
      UPDATE users SET
        name = ?, role = ?, specialty = ?, headline = ?, bio = ?, location = ?,
        avatar_color = ?, hourly_rate = ?, turnaround = ?, availability = ?,
        skills = ?, software = ?, packages = ?
      WHERE id = ?
    `).run(
      name !== undefined && name.trim() ? name.trim() : current.name,
      role === 'client' || role === 'editor' ? role : current.role,
      specialty !== undefined ? specialty : current.specialty,
      headline !== undefined ? headline : current.headline,
      bio !== undefined ? bio : current.bio,
      location !== undefined ? location : current.location,
      avatarColor || current.avatar_color,
      hourlyRate !== undefined ? Math.max(0, Number(hourlyRate) || 0) : current.hourly_rate,
      turnaround !== undefined ? turnaround : current.turnaround,
      ['Available', 'Busy', 'Booked'].includes(availability) ? availability : current.availability,
      Array.isArray(skills) ? JSON.stringify(skills) : current.skills,
      Array.isArray(software) ? JSON.stringify(software) : current.software,
      Array.isArray(packages) ? JSON.stringify(packages) : current.packages,
      req.user.id
    )

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)
    res.json({ user: formatUser(updated, { includeEmail: true }) })
  } catch (err) {
    console.error('Profile update error:', err)
    res.status(500).json({ error: 'Failed to update profile.' })
  }
})

export default router
