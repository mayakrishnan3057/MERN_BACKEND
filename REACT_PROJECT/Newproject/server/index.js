import express from 'express'
import cors from 'cors'
import { db, UPLOADS_DIR } from './db.js'
import authRoutes from './routes/auth.js'
import editorRoutes from './routes/editors.js'
import videoRoutes from './routes/videos.js'
import projectRoutes from './routes/projects.js'
import reviewRoutes from './routes/reviews.js'
import messageRoutes from './routes/messages.js'

const app = express()
const PORT = Number(process.env.PORT || 5000)

app.use(cors())
app.use(express.json({ limit: '15mb' }))
app.use('/uploads', express.static(UPLOADS_DIR))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'VEDIT STUDIO API', timestamp: new Date().toISOString() })
})

app.get('/api/stats', (_req, res) => {
  const editors = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'editor'").get().c
  const videos = db.prepare("SELECT COUNT(*) as c FROM videos WHERE visibility = 'public'").get().c
  const totalViews = db.prepare("SELECT COALESCE(SUM(views), 0) as c FROM videos WHERE visibility = 'public'").get().c
  const reviews = db.prepare('SELECT COUNT(*) as c FROM reviews').get().c
  const avgRating = db.prepare('SELECT COALESCE(AVG(rating), 0) as a FROM reviews').get().a
  const projects = db.prepare('SELECT COUNT(*) as c FROM projects').get().c

  res.json({
    editors,
    videos,
    totalViews,
    reviews,
    avgRating: Number(Number(avgRating).toFixed(1)),
    projects,
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/editors', editorRoutes)
app.use('/api/videos', videoRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/messages', messageRoutes)

app.use((err, _req, res, _next) => {
  console.error('Server error:', err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`VEDIT STUDIO API running at http://localhost:${PORT}`)
})
