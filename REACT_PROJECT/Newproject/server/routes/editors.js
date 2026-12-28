import express from 'express'
import { db, formatUser, safeJsonParse } from '../db.js'
import { optionalAuth, requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.get('/', optionalAuth, (req, res) => {
  try {
    const {
      q = '',
      specialty = '',
      minRating = 0,
      availability = '',
      maxRate = 0,
      sort = 'top_rated',
      includeClients = 'false',
    } = req.query

    const viewerId = req.user?.id || -1
    const params = [viewerId]
    const where = ['1=1']

    if (includeClients !== 'true') {
      where.push("u.role = 'editor'")
    }

    if (q && q.trim()) {
      const like = `%${q.trim().toLowerCase()}%`
      where.push(`(
        LOWER(u.name) LIKE ? OR
        LOWER(u.editor_id) LIKE ? OR
        LOWER(u.specialty) LIKE ? OR
        LOWER(u.headline) LIKE ? OR
        LOWER(u.bio) LIKE ? OR
        LOWER(u.location) LIKE ? OR
        LOWER(u.skills) LIKE ? OR
        LOWER(u.software) LIKE ?
      )`)
      params.push(like, like, like, like, like, like, like, like)
    }

    if (specialty && specialty !== 'All') {
      where.push('u.specialty = ?')
      params.push(specialty)
    }

    if (availability && availability !== 'All') {
      where.push('u.availability = ?')
      params.push(availability)
    }

    if (Number(maxRate) > 0) {
      where.push('u.hourly_rate <= ?')
      params.push(Number(maxRate))
    }

    const orderMap = {
      top_rated: 'avg_rating DESC, review_count DESC, total_views DESC',
      most_reviewed: 'review_count DESC, avg_rating DESC',
      most_popular: 'total_views DESC, avg_rating DESC',
      rate_low: 'u.hourly_rate ASC, avg_rating DESC',
      rate_high: 'u.hourly_rate DESC, avg_rating DESC',
      newest: 'u.created_at DESC',
    }
    const orderBy = orderMap[sort] || orderMap.top_rated

    const rows = db.prepare(`
      SELECT u.*,
        COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.editor_id = u.id), 0) as avg_rating,
        (SELECT COUNT(*) FROM reviews r WHERE r.editor_id = u.id) as review_count,
        (SELECT COUNT(*) FROM videos v WHERE v.user_id = u.id AND v.visibility = 'public') as video_count,
        (SELECT COALESCE(SUM(v.views), 0) FROM videos v WHERE v.user_id = u.id AND v.visibility = 'public') as total_views,
        (SELECT COUNT(*) FROM follows f WHERE f.following_id = u.id) as follower_count,
        (SELECT COUNT(*) FROM follows f WHERE f.following_id = u.id AND f.follower_id = ?) as is_following
      FROM users u
      WHERE ${where.join(' AND ')}
      ORDER BY ${orderBy}
    `).all(...params)

    const minR = Number(minRating) || 0
    const editors = rows
      .filter((r) => (minR > 0 ? Number(r.avg_rating) >= minR : true))
      .map((row) => formatUser(row))

    res.json({ editors, total: editors.length })
  } catch (err) {
    console.error('List editors error:', err)
    res.status(500).json({ error: 'Failed to load editors.' })
  }
})

router.get('/:identifier', optionalAuth, (req, res) => {
  try {
    const { identifier } = req.params
    const viewerId = req.user?.id || -1
    const isNumeric = /^\d+$/.test(identifier)

    const row = db.prepare(`
      SELECT u.*,
        COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.editor_id = u.id), 0) as avg_rating,
        (SELECT COUNT(*) FROM reviews r WHERE r.editor_id = u.id) as review_count,
        (SELECT COUNT(*) FROM videos v WHERE v.user_id = u.id AND v.visibility = 'public') as video_count,
        (SELECT COALESCE(SUM(v.views), 0) FROM videos v WHERE v.user_id = u.id AND v.visibility = 'public') as total_views,
        (SELECT COUNT(*) FROM follows f WHERE f.following_id = u.id) as follower_count,
        (SELECT COUNT(*) FROM follows f WHERE f.following_id = u.id AND f.follower_id = ?) as is_following
      FROM users u
      WHERE ${isNumeric ? 'u.id = ?' : 'UPPER(u.editor_id) = UPPER(?)'}
    `).get(viewerId, isNumeric ? Number(identifier) : identifier)

    if (!row) return res.status(404).json({ error: 'Editor profile not found.' })

    // Increment profile view count when someone else views
    if (viewerId !== row.id) {
      db.prepare('UPDATE users SET profile_views = profile_views + 1 WHERE id = ?').run(row.id)
      row.profile_views += 1
    }

    const videos = db.prepare(`
      SELECT v.*,
        (SELECT COUNT(*) FROM video_likes vl WHERE vl.video_id = v.id) as likes_count,
        (SELECT COUNT(*) FROM video_likes vl WHERE vl.video_id = v.id AND vl.user_id = ?) as is_liked,
        (SELECT COUNT(*) FROM bookmarks b WHERE b.video_id = v.id AND b.user_id = ?) as is_bookmarked
      FROM videos v
      WHERE v.user_id = ? AND (v.visibility = 'public' OR v.user_id = ?)
      ORDER BY v.created_at DESC
    `).all(viewerId, viewerId, row.id, viewerId).map((v) => ({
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
      likesCount: v.likes_count,
      isLiked: Boolean(v.is_liked),
      isBookmarked: Boolean(v.is_bookmarked),
      visibility: v.visibility,
      createdAt: v.created_at,
      editor: {
        id: row.id,
        editorId: row.editor_id,
        name: row.name,
        avatarColor: row.avatar_color,
        verified: Boolean(row.verified),
        specialty: row.specialty,
      },
    }))

    const reviews = db.prepare(`
      SELECT r.*, a.name as author_name, a.editor_id as author_editor_id,
        a.avatar_color as author_avatar_color, a.role as author_role
      FROM reviews r
      JOIN users a ON a.id = r.author_id
      WHERE r.editor_id = ?
      ORDER BY r.created_at DESC
    `).all(row.id).map((r) => ({
      id: r.id,
      editorId: r.editor_id,
      authorId: r.author_id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      projectType: r.project_type,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      author: {
        id: r.author_id,
        editorId: r.author_editor_id,
        name: r.author_name,
        avatarColor: r.author_avatar_color,
        role: r.author_role,
      },
    }))

    // Rating distribution
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    reviews.forEach((r) => {
      if (distribution[r.rating] !== undefined) distribution[r.rating] += 1
    })

    res.json({
      editor: formatUser(row),
      videos,
      reviews,
      ratingDistribution: distribution,
    })
  } catch (err) {
    console.error('Get editor error:', err)
    res.status(500).json({ error: 'Failed to load editor profile.' })
  }
})

router.post('/:id/follow', requireAuth, (req, res) => {
  const targetId = Number(req.params.id)
  if (targetId === req.user.id) {
    return res.status(400).json({ error: 'You cannot follow yourself.' })
  }
  const target = db.prepare('SELECT id FROM users WHERE id = ?').get(targetId)
  if (!target) return res.status(404).json({ error: 'User not found.' })

  const existing = db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(req.user.id, targetId)
  if (existing) {
    db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(req.user.id, targetId)
  } else {
    db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(req.user.id, targetId)
  }
  const followerCount = db.prepare('SELECT COUNT(*) as c FROM follows WHERE following_id = ?').get(targetId).c
  res.json({ isFollowing: !existing, followerCount })
})

export default router
