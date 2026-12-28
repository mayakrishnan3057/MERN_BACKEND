import express from 'express'
import { db } from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.post('/', requireAuth, (req, res) => {
  try {
    const { editorId, rating, title = '', comment, projectType = 'Video Editing' } = req.body || {}
    const targetEditorId = Number(editorId)
    const numericRating = Number(rating)

    if (!targetEditorId || !comment || !comment.trim()) {
      return res.status(400).json({ error: 'Editor ID and review comment are required.' })
    }
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' })
    }
    if (targetEditorId === req.user.id) {
      return res.status(400).json({ error: 'You cannot review your own profile.' })
    }

    const editor = db.prepare('SELECT id FROM users WHERE id = ?').get(targetEditorId)
    if (!editor) return res.status(404).json({ error: 'Editor not found.' })

    const existing = db.prepare('SELECT id FROM reviews WHERE editor_id = ? AND author_id = ?').get(targetEditorId, req.user.id)
    let reviewId
    if (existing) {
      db.prepare(`
        UPDATE reviews SET rating = ?, title = ?, comment = ?, project_type = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(numericRating, title.trim(), comment.trim(), projectType, existing.id)
      reviewId = existing.id
    } else {
      const result = db.prepare(`
        INSERT INTO reviews (editor_id, author_id, rating, title, comment, project_type)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(targetEditorId, req.user.id, numericRating, title.trim(), comment.trim(), projectType)
      reviewId = Number(result.lastInsertRowid)
    }

    const r = db.prepare(`
      SELECT r.*, a.name as author_name, a.editor_id as author_editor_id,
        a.avatar_color as author_avatar_color, a.role as author_role
      FROM reviews r JOIN users a ON a.id = r.author_id WHERE r.id = ?
    `).get(reviewId)

    const stats = db.prepare('SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE editor_id = ?').get(targetEditorId)

    res.status(existing ? 200 : 201).json({
      review: {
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
      },
      avgRating: Number(Number(stats.avg_rating || 0).toFixed(1)),
      reviewCount: stats.count,
    })
  } catch (err) {
    console.error('Review error:', err)
    res.status(500).json({ error: 'Failed to submit review.' })
  }
})

router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id)
  if (!existing) return res.status(404).json({ error: 'Review not found.' })
  if (existing.author_id !== req.user.id) return res.status(403).json({ error: 'Not authorized to delete this review.' })

  db.prepare('DELETE FROM reviews WHERE id = ?').run(id)
  const stats = db.prepare('SELECT COALESCE(AVG(rating), 0) as avg_rating, COUNT(*) as count FROM reviews WHERE editor_id = ?').get(existing.editor_id)
  res.json({ deleted: true, avgRating: Number(Number(stats.avg_rating).toFixed(1)), reviewCount: stats.count })
})

export default router
