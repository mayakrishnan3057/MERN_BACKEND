import express from 'express'
import { db, safeJsonParse } from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

function mapProject(p) {
  return {
    id: p.id,
    userId: p.user_id,
    title: p.title,
    description: p.description,
    aspectRatio: p.aspect_ratio,
    resolution: p.resolution,
    duration: p.duration,
    thumbnailStyle: p.thumbnail_style,
    sourceType: p.source_type,
    timelineData: safeJsonParse(p.timeline_data, {}),
    status: p.status,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  }
}

router.get('/', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC').all(req.user.id)
  res.json({ projects: rows.map(mapProject) })
})

router.get('/:id', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id)
  if (!row) return res.status(404).json({ error: 'Project not found.' })
  res.json({ project: mapProject(row) })
})

router.post('/', requireAuth, (req, res) => {
  try {
    const {
      title = 'Untitled Project',
      description = '',
      aspectRatio = '16:9',
      resolution = '1080',
      duration = 14,
      thumbnailStyle = 'linear-gradient(135deg, #2E1065 0%, #0E7490 100%)',
      sourceType = 'studio',
      timelineData = {},
      status = 'draft',
    } = req.body || {}

    const result = db.prepare(`
      INSERT INTO projects (user_id, title, description, aspect_ratio, resolution, duration, thumbnail_style, source_type, timeline_data, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id,
      title.trim() || 'Untitled Project',
      description,
      aspectRatio,
      String(resolution),
      Number(duration) || 14,
      thumbnailStyle,
      sourceType === 'reference' ? 'reference' : 'studio',
      JSON.stringify(timelineData),
      status
    )

    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid)
    res.status(201).json({ project: mapProject(row) })
  } catch (err) {
    console.error('Create project error:', err)
    res.status(500).json({ error: 'Failed to save project.' })
  }
})

router.put('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?').get(id, req.user.id)
  if (!existing) return res.status(404).json({ error: 'Project not found.' })

  const { title, description, aspectRatio, resolution, duration, thumbnailStyle, timelineData, status } = req.body || {}

  db.prepare(`
    UPDATE projects SET
      title = ?, description = ?, aspect_ratio = ?, resolution = ?, duration = ?,
      thumbnail_style = ?, timeline_data = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    title !== undefined && title.trim() ? title.trim() : existing.title,
    description !== undefined ? description : existing.description,
    aspectRatio || existing.aspect_ratio,
    resolution ? String(resolution) : existing.resolution,
    duration !== undefined ? Number(duration) || 1 : existing.duration,
    thumbnailStyle || existing.thumbnail_style,
    timelineData !== undefined ? JSON.stringify(timelineData) : existing.timeline_data,
    status || existing.status,
    id
  )

  const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(id)
  res.json({ project: mapProject(updated) })
})

router.delete('/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id)
  const existing = db.prepare('SELECT id FROM projects WHERE id = ? AND user_id = ?').get(id, req.user.id)
  if (!existing) return res.status(404).json({ error: 'Project not found.' })
  db.prepare('DELETE FROM projects WHERE id = ?').run(id)
  res.json({ deleted: true })
})

export default router
