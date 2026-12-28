import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { seedDatabase } from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const DATA_DIR = path.join(__dirname, 'data')
export const UPLOADS_DIR = path.join(__dirname, 'uploads')

fs.mkdirSync(DATA_DIR, { recursive: true })
fs.mkdirSync(UPLOADS_DIR, { recursive: true })

const DB_PATH = path.join(DATA_DIR, 'vedit.db')
export const db = new DatabaseSync(DB_PATH)

db.exec('PRAGMA foreign_keys = ON;')
db.exec('PRAGMA journal_mode = WAL;')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    editor_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'editor',
    specialty TEXT DEFAULT 'Cinematic',
    headline TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    location TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '',
    avatar_color TEXT DEFAULT '#8B5CF6',
    cover_gradient TEXT DEFAULT 'linear-gradient(135deg, #1E1B4B 0%, #0F172A 50%, #083344 100%)',
    hourly_rate INTEGER DEFAULT 45,
    turnaround TEXT DEFAULT '24-48 hrs',
    availability TEXT DEFAULT 'Available',
    skills TEXT DEFAULT '[]',
    software TEXT DEFAULT '[]',
    packages TEXT DEFAULT '[]',
    verified INTEGER DEFAULT 0,
    response_time TEXT DEFAULT 'Under 2 hrs',
    profile_views INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    aspect_ratio TEXT DEFAULT '16:9',
    resolution TEXT DEFAULT '1080',
    duration REAL DEFAULT 15,
    thumbnail_style TEXT DEFAULT 'linear-gradient(135deg, #4C1D95, #0E7490)',
    source_type TEXT DEFAULT 'studio',
    timeline_data TEXT NOT NULL DEFAULT '{}',
    status TEXT DEFAULT 'draft',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT DEFAULT 'Cinematic',
    tags TEXT DEFAULT '[]',
    aspect_ratio TEXT DEFAULT '16:9',
    resolution TEXT DEFAULT '1080p',
    duration REAL DEFAULT 30,
    video_url TEXT DEFAULT '',
    thumbnail_url TEXT DEFAULT '',
    thumbnail_style TEXT DEFAULT 'linear-gradient(135deg, #4C1D95, #0E7490)',
    reference_matched INTEGER DEFAULT 0,
    color_palette TEXT DEFAULT '[]',
    views INTEGER DEFAULT 0,
    visibility TEXT DEFAULT 'public',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS video_likes (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    video_id INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, video_id)
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    video_id INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, video_id)
  );

  CREATE TABLE IF NOT EXISTS follows (
    follower_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (follower_id, following_id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    editor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    title TEXT DEFAULT '',
    comment TEXT NOT NULL,
    project_type TEXT DEFAULT 'Video Editing',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(editor_id, author_id)
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user1_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user2_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    last_message_at TEXT DEFAULT CURRENT_TIMESTAMP,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user1_id, user2_id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    brief_data TEXT DEFAULT NULL,
    read_at TEXT DEFAULT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`)

export function generateUniqueEditorId() {
  for (let i = 0; i < 50; i++) {
    const num = Math.floor(10000 + Math.random() * 89999)
    const candidate = `VD-${num}`
    const exists = db.prepare('SELECT id FROM users WHERE editor_id = ?').get(candidate)
    if (!exists) return candidate
  }
  return `VD-${Date.now().toString().slice(-6)}`
}

export function safeJsonParse(str, fallback) {
  if (!str || typeof str !== 'string') return fallback
  try {
    return JSON.parse(str)
  } catch {
    return fallback
  }
}

export function formatUser(row, opts = {}) {
  if (!row) return null
  const user = {
    id: row.id,
    editorId: row.editor_id,
    name: row.name,
    role: row.role,
    specialty: row.specialty,
    headline: row.headline,
    bio: row.bio,
    location: row.location,
    avatarUrl: row.avatar_url,
    avatarColor: row.avatar_color,
    coverGradient: row.cover_gradient,
    hourlyRate: row.hourly_rate,
    turnaround: row.turnaround,
    availability: row.availability,
    skills: safeJsonParse(row.skills, []),
    software: safeJsonParse(row.software, []),
    packages: safeJsonParse(row.packages, []),
    verified: Boolean(row.verified),
    responseTime: row.response_time,
    profileViews: row.profile_views || 0,
    createdAt: row.created_at,
  }
  if (opts.includeEmail) user.email = row.email
  if (row.avg_rating !== undefined) user.avgRating = Number(Number(row.avg_rating || 0).toFixed(1))
  if (row.review_count !== undefined) user.reviewCount = Number(row.review_count || 0)
  if (row.video_count !== undefined) user.videoCount = Number(row.video_count || 0)
  if (row.total_views !== undefined) user.totalViews = Number(row.total_views || 0)
  if (row.follower_count !== undefined) user.followerCount = Number(row.follower_count || 0)
  if (row.is_following !== undefined) user.isFollowing = Boolean(row.is_following)
  return user
}

seedDatabase(db)
