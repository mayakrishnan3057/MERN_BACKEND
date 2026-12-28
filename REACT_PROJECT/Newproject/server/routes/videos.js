import express from 'express'
import multer from 'multer'
import path from 'node:path'
import { db, safeJsonParse, UPLOADS_DIR } from '../db.js'
import { optionalAuth, requireAuth } from '../middleware/auth.js'

const router = express.Router()

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.webm'
    cb(null, `vid-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 120 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('video/') || file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only video and image files are allowed.'))
    }
  },
})

function mapVideo(v) {
  return {
    id: v.id,
    userId: v.user_id,
    projectId: v.project_id,
    title: v.title,
    description: v.description,
    category: v.category,
    tags: safeJsonParse(v.tags, []),
    aspectRatio: v.aspect_ratio,
    resolution: v.resolution,
    duration: v.duration,
    videoUrl: v.video_url,
    thumbnailUrl: v.thumbnail_url,
    thumbnailStyle: v.thumbnail_style,
    referenceMatched: Boolean(v.reference_matched),
    colorPalette: safeJsonParse(v.color_palette, []),
    views: v.views,
    likesCount: Number(v.likes_count || 0),
    isLiked: Boolean(v.is_liked),
    isBookmarked: Boolean(v.is_bookmarked),
    visibility: v.visibility,
    createdAt: v.created_at,
    editor: {
      id: v.editor_user_id,
      editorId: v.editor_code,
      name: v.editor_name,
      avatarColor: v.editor_avatar_color,
      verified: Boolean(v.editor_verified),
      specialty: v.editor_specialty,
    },
  }
}

router.get('/', optionalAuth, (req, res) => {
  try {
    const { q = '', category = '', aspectRatio = '', referenceOnly = '', sort = 'popular', mine = '', bookmarked = '' } = req.query
    const viewerId = req.user?.id || -1
    const params = [viewerId, viewerId]
    const where = ['1=1']

    if (mine === 'true') {
      if (!req.user) return res.status(401).json({ error: 'Authentication required.' })
      where.push('v.user_id = ?')
      params.push(req.user.id)
    } else if (bookmarked === 'true') {
      if (!req.user) return res.status(401).json({ error: 'Authentication required.' })
      where.push('EXISTS (SELECT 1 FROM bookmarks b WHERE b.video_id = v.id AND b.user_id = ?)')
      params.push(req.user.id)
    } else {
      where.push("v.visibility = 'public'")
    }

    if (q && q.trim()) {
      const like = `%${q.trim().toLowerCase()}%`
      where.push(`(
        LOWER(v.title) LIKE ? OR
        LOWER(v.description) LIKE ? OR
        LOWER(v.tags) LIKE ? OR
        LOWER(v.category) LIKE ? OR
        LOWER(u.name) LIKE ? OR
        LOWER(u.editor_id) LIKE ?
      )`)
      params.push(like, like, like, like, like, like)
    }

    if (category && category !== 'All') {
      where.push('v.category = ?')
      params.push(category)
    }

    if (aspectRatio && aspectRatio !== 'All') {
      where.push('v.aspect_ratio = ?')
      params.push(aspectRatio)
    }

    if (referenceOnly === 'true') {
      where.push('v.reference_matched = 1')
    }

    const orderMap = {
      popular: 'v.views DESC, likes_count DESC',
      liked: 'likes_count DESC, v.views DESC',
      newest: 'v.created_at DESC',
    }
    const orderBy = orderMap[sort] || orderMap.popular

    const rows = db.prepare(`
      SELECT v.*,
        u.id as editor_user_id, u.editor_id as editor_code, u.name as editor_name,
        u.avatar_color as editor_avatar_color, u.verified as editor_verified, u.specialty as editor_specialty,
        (SELECT COUNT(*) FROM video_likes vl WHERE vl.video_id = v.id) as likes_count,
        (SELECT COUNT(*) FROM video_likes vl WHERE vl.video_id = v.id AND vl.user_id = ?) as is_liked,
        (SELECT COUNT(*) FROM bookmarks b WHERE b.video_id = v.id AND b.user_id = ?) as is_bookmarked
      FROM videos v
      JOIN users u ON u.id = v.user_id
      WHERE ${where.join(' AND ')}
      ORDER BY ${orderBy}
    `).all(...params)

    res.json({ videos: rows.map(mapVideo), total: rows.length })
  } catch (err) {
    console.error('List videos error:', err)
    res.status(500).json({ error: 'Failed to load videos.' })
  }
})

router.post('/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' })
  res.json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  })
})

router.post('/', requireAuth, (req, res) => {
  try {
    const {
      title,
      description = '',
      category = 'Cinematic',
      tags = [],
      aspectRatio = '16:9',
      resolution = '1080p',
      duration = 30,
      videoUrl = '',
      thumbnailUrl = '',
      thumbnailStyle = 'linear-gradient(135deg, #4C1D95 0%, #0E7490 100%)',
      referenceMatched = false,
      colorPalette = ['#8B5CF6', '#06B6D4', '#0F172A'],
      visibility = 'public',
      projectId = null,
    } = req.body || {}

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Video title is required.' })
    }

    const parsedTags = Array.isArray(tags)
      ? tags.filter(Boolean)
      : String(tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)

    const result = db.prepare(`
      INSERT INTO videos (
        user_id, project_id, title, description, category, tags, aspect_ratio, resolution,
        duration, video_url, thumbnail_url, thumbnail_style, reference_matched, color_palette, visibility
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id,
      projectId ? Number(projectId) : null,
      title.trim(),
      description.trim(),
      category,
      JSON.stringify(parsedTags),
      aspectRatio,
      resolution,
      Number(duration) || 30,
      videoUrl,
      thumbnailUrl,
      thumbnailStyle,
      referenceMatched ? 1 : 0,
      JSON.stringify(Array.isArray(colorPalette) ? colorPalette : []),
      visibility === 'unlisted' ? 'unlisted' : 'public'
    )

    const row = db.prepare(`
      SELECT v.*,
        u.id as editor_user_id, u.editor_id as editor_code, u.name as editor_name,
        u.avatar_color as editor_avatar_color, u.verified as editor_verified, u.specialty as editor_specialty,
        0 as likes_count, 0 as is_liked, 0 as is_bookmarked
      FROM videos v JOIN users u ON u.id = v.user_id WHERE v.id = ?
    `).get(result.lastInsertRowid)

    res.status(201).json({ video: mapVideo(row) })
  } catch (err) {
    console.error('Create video error:', err)
    res.status(500).json({ error: 'Failed to publish video.' })
  }
})

router.put('/:id', requireAuth, (req, res) => {
  const videoId = Number(req.params.id)
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(videoId)
  if (!existing) return res.status(404).json({ error: 'Video not found.' })
  if (existing.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized to edit this video.' })

  const { title, description, category, visibility, tags } = req.body || {}
  db.prepare(`
    UPDATE videos SET title = ?, description = ?, category = ?, visibility = ?, tags = ? WHERE id = ?
  `).run(
    title !== undefined && title.trim() ? title.trim() : existing.title,
    description !== undefined ? description : existing.description,
    category !== undefined ? category : existing.category,
    visibility === 'unlisted' || visibility === 'public' ? visibility : existing.visibility,
    Array.isArray(tags) ? JSON.stringify(tags) : existing.tags,
    videoId
  )
  const row = db.prepare(`
    SELECT v.*,
      u.id as editor_user_id, u.editor_id as editor_code, u.name as editor_name,
      u.avatar_color as editor_avatar_color, u.verified as editor_verified, u.specialty as editor_specialty,
      (SELECT COUNT(*) FROM video_likes vl WHERE vl.video_id = v.id) as likes_count,
      (SELECT COUNT(*) FROM video_likes vl WHERE vl.video_id = v.id AND vl.user_id = ?) as is_liked,
      (SELECT COUNT(*) FROM bookmarks b WHERE b.video_id = v.id AND b.user_id = ?) as is_bookmarked
    FROM videos v JOIN users u ON u.id = v.user_id WHERE v.id = ?
  `).get(req.user.id, req.user.id, videoId)
  res.json({ video: mapVideo(row) })
})

router.delete('/:id', requireAuth, (req, res) => {
  const videoId = Number(req.params.id)
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(videoId)
  if (!existing) return res.status(404).json({ error: 'Video not found.' })
  if (existing.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized to delete this video.' })
  db.prepare('DELETE FROM videos WHERE id = ?').run(videoId)
  res.json({ deleted: true })
})

router.post('/:id/view', (req, res) => {
  const videoId = Number(req.params.id)
  db.prepare('UPDATE videos SET views = views + 1 WHERE id = ?').run(videoId)
  const row = db.prepare('SELECT views FROM videos WHERE id = ?').get(videoId)
  if (!row) return res.status(404).json({ error: 'Video not found.' })
  res.json({ views: row.views })
})

router.post('/:id/like', requireAuth, (req, res) => {
  const videoId = Number(req.params.id)
  const exists = db.prepare('SELECT id FROM videos WHERE id = ?').get(videoId)
  if (!exists) return res.status(404).json({ error: 'Video not found.' })

  const liked = db.prepare('SELECT 1 FROM video_likes WHERE user_id = ? AND video_id = ?').get(req.user.id, videoId)
  if (liked) {
    db.prepare('DELETE FROM video_likes WHERE user_id = ? AND video_id = ?').run(req.user.id, videoId)
  } else {
    db.prepare('INSERT INTO video_likes (user_id, video_id) VALUES (?, ?)').run(req.user.id, videoId)
  }
  const likesCount = db.prepare('SELECT COUNT(*) as c FROM video_likes WHERE video_id = ?').get(videoId).c
  res.json({ isLiked: !liked, likesCount })
})

router.post('/:id/bookmark', requireAuth, (req, res) => {
  const videoId = Number(req.params.id)
  const exists = db.prepare('SELECT id FROM videos WHERE id = ?').get(videoId)
  if (!exists) return res.status(404).json({ error: 'Video not found.' })

  const saved = db.prepare('SELECT 1 FROM bookmarks WHERE user_id = ? AND video_id = ?').get(req.user.id, videoId)
  if (saved) {
    db.prepare('DELETE FROM bookmarks WHERE user_id = ? AND video_id = ?').run(req.user.id, videoId)
  } else {
    db.prepare('INSERT INTO bookmarks (user_id, video_id) VALUES (?, ?)').run(req.user.id, videoId)
  }
  res.json({ isBookmarked: !saved })
})

export default router
