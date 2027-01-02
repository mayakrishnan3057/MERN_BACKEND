import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import {
  WORKSPACE_ROOT,
  MIME_TYPES,
  safePath,
  scanWorkspace,
  readWorkspaceFile,
  buildTreeNode,
  toRelativePosix,
} from './scanner.js';
import {
  listActivePreviews,
  startProjectPreview,
  stopAllPreviews,
  stopProjectPreview,
} from './previewManager.js';
import {
  loadDb,
  saveDb,
  makeId,
  pushHistory,
  publicStudentSnapshot,
} from './store.js';
import {
  getBearerToken,
  hashPassword,
  signToken,
  verifyPassword,
  verifyToken,
} from './auth.js';

const PORT = Number(process.env.API_PORT || process.env.PORT || 5011);
const HOST = process.env.HOST || '127.0.0.1';
const DIST_DIR = path.join(WORKSPACE_ROOT, 'dist');

const app = express();
const db = loadDb();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  // Sandboxed opaque-origin frames need CORS permission to load the module entry.
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});

function isAdminRequest(req) {
  const token = getBearerToken(req);
  if (!token) return null;
  const payload = verifyToken(token, db.admin.sessionSecret);
  if (!payload || payload.role !== 'admin') return null;
  return payload;
}

function requireAdmin(req, res, next) {
  const admin = isAdminRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Teacher/Admin authorization required. Please sign in.' });
  }
  req.admin = admin;
  next();
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ─── Health ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'CodeRoom Learning Platform API',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ─── Real MERN_BACKEND Dynamic Workspace Scanner ───────────────────────
app.get('/api/workspace/tree', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(scanWorkspace());
});

// Backward-compatible alias for earlier API path
app.get('/api/tree', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(scanWorkspace());
});

app.get('/api/workspace/folder', (req, res) => {
  const requested = String(req.query.path || '');
  const absolute = safePath(requested);
  if (!absolute || !fs.existsSync(absolute) || !fs.statSync(absolute).isDirectory()) {
    return res.status(404).json({ error: 'Folder not found in workspace.' });
  }
  const relative = toRelativePosix(absolute);
  const node = buildTreeNode(relative, 1, 5);
  if (!node) return res.status(404).json({ error: 'Unable to read folder.' });
  res.json(node);
});

app.get('/api/workspace/file', (req, res) => {
  const result = readWorkspaceFile(String(req.query.path || ''));
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  res.json(result);
});

app.get('/api/file', (req, res) => {
  const result = readWorkspaceFile(String(req.query.path || ''));
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  res.json(result);
});

app.get('/api/workspace/previews', (_req, res) => {
  res.json({ previews: listActivePreviews() });
});

app.get('/api/workspace/preview', async (req, res) => {
  const target = safePath(String(req.query.path || ''));
  if (!target || !fs.existsSync(target)) {
    return res.status(404).json({ error: 'Project path not found in workspace.' });
  }
  try {
    const info = await startProjectPreview(target);
    res.json(info);
  } catch (err) {
    res.status(422).json({ error: err.message || 'Could not start React preview server.' });
  }
});

app.get('/api/preview', async (req, res) => {
  const target = safePath(String(req.query.path || ''));
  if (!target || !fs.existsSync(target)) {
    return res.status(404).json({ error: 'Project path not found in workspace.' });
  }
  try {
    const info = await startProjectPreview(target);
    res.json(info);
  } catch (err) {
    res.status(422).json({ error: err.message || 'Could not start React preview server.' });
  }
});

app.post('/api/workspace/preview/stop', (req, res) => {
  const project = String(req.body?.project || '');
  const stopped = stopProjectPreview(project);
  res.json({ stopped, project });
});

// Safe static file serving for real workspace assets (HTML, PDF, images, etc.)
app.use('/source', (req, res) => {
  const relPath = req.path.replace(/^\/+/, '');
  const absolute = safePath(relPath);
  if (!absolute || !fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    return res.status(404).type('text/plain').send('Source file not found.');
  }
  const ext = path.extname(absolute).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  res.setHeader('Content-Type', mime);
  res.setHeader('Cache-Control', 'no-store');
  if (ext === '.pdf') {
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(absolute)}"`);
  }
  fs.createReadStream(absolute).pipe(res);
});

// The live lesson inventory comes only from the project workspace scanner.
app.get('/api/platform', (_req, res) => {
  const workspace = scanWorkspace();
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    technologies: [],
    days: [],
    tasks: [],
    student: publicStudentSnapshot(db),
    workspace,
    previews: listActivePreviews(),
  });
});

app.get('/api/tasks/:id', (req, res) => {
  const admin = Boolean(isAdminRequest(req));
  const task = db.tasks.find((t) => t.id === req.params.id);
  if (!task || (!admin && task.published === false)) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  res.json({ task });
});

// ─── Student Progress, Bookmarks, Notes, Drafts, History, Settings ─────
app.put('/api/student/toggle-complete', (req, res) => {
  const itemId = String(req.body?.id || '').trim();
  if (!itemId) return res.status(400).json({ error: 'Item ID is required.' });
  const set = new Set(db.student.completedIds || []);
  let completed;
  if (set.has(itemId)) {
    set.delete(itemId);
    completed = false;
  } else {
    set.add(itemId);
    completed = true;
    pushHistory(db, {
      type: 'complete',
      targetType: req.body?.targetType || 'task',
      targetId: itemId,
      title: String(req.body?.title || itemId),
      techId: req.body?.techId || null,
      path: req.body?.path || null,
    });
  }
  db.student.completedIds = Array.from(set);
  saveDb(db);
  res.json({ completed, completedIds: db.student.completedIds, history: db.student.history });
});

app.put('/api/student/toggle-bookmark', (req, res) => {
  const itemId = String(req.body?.id || '').trim();
  if (!itemId) return res.status(400).json({ error: 'Item ID is required.' });
  const set = new Set(db.student.bookmarks || []);
  let bookmarked;
  if (set.has(itemId)) {
    set.delete(itemId);
    bookmarked = false;
  } else {
    set.add(itemId);
    bookmarked = true;
    pushHistory(db, {
      type: 'bookmark',
      targetType: req.body?.targetType || 'task',
      targetId: itemId,
      title: String(req.body?.title || itemId),
      techId: req.body?.techId || null,
      path: req.body?.path || null,
    });
  }
  db.student.bookmarks = Array.from(set);
  saveDb(db);
  res.json({ bookmarked, bookmarks: db.student.bookmarks, history: db.student.history });
});

app.put('/api/student/note', (req, res) => {
  const itemId = String(req.body?.id || '').trim();
  if (!itemId) return res.status(400).json({ error: 'Item ID is required.' });
  const text = String(req.body?.note || '');
  db.student.notes = db.student.notes || {};
  if (text.trim()) {
    db.student.notes[itemId] = text;
  } else {
    delete db.student.notes[itemId];
  }
  saveDb(db);
  res.json({ id: itemId, note: db.student.notes[itemId] || '', notes: db.student.notes });
});

app.put('/api/student/draft', (req, res) => {
  const itemId = String(req.body?.id || '').trim();
  if (!itemId) return res.status(400).json({ error: 'Item ID is required.' });
  db.student.drafts = db.student.drafts || {};
  if (req.body?.code === null) {
    delete db.student.drafts[itemId];
  } else {
    db.student.drafts[itemId] = String(req.body?.code ?? '');
  }
  saveDb(db);
  res.json({ id: itemId, saved: true });
});

app.post('/api/student/activity', (req, res) => {
  const targetId = String(req.body?.targetId || '').trim();
  if (!targetId) return res.status(400).json({ error: 'targetId is required.' });
  pushHistory(db, {
    type: String(req.body?.type || 'view'),
    targetType: String(req.body?.targetType || 'task'),
    targetId,
    title: String(req.body?.title || targetId),
    techId: req.body?.techId || null,
    path: req.body?.path || null,
  });
  saveDb(db);
  res.json({ history: db.student.history });
});

app.delete('/api/student/history', (_req, res) => {
  db.student.history = [];
  saveDb(db);
  res.json({ history: [] });
});

app.put('/api/student/profile', (req, res) => {
  const incoming = req.body || {};
  db.student.profile = {
    ...db.student.profile,
    name: String(incoming.name ?? db.student.profile.name).trim() || 'Institute Student',
    email: String(incoming.email ?? db.student.profile.email).trim(),
    batch: String(incoming.batch ?? db.student.profile.batch).trim(),
    bio: String(incoming.bio ?? db.student.profile.bio).trim(),
    dailyGoal: Math.max(1, Math.min(20, Number(incoming.dailyGoal ?? db.student.profile.dailyGoal) || 3)),
  };
  saveDb(db);
  res.json({ profile: db.student.profile });
});

app.put('/api/student/settings', (req, res) => {
  const incoming = req.body || {};
  db.student.settings = {
    ...db.student.settings,
    ...incoming,
    editorFontSize: Math.max(11, Math.min(22, Number(incoming.editorFontSize ?? db.student.settings.editorFontSize) || 13)),
    tabSize: Number(incoming.tabSize ?? db.student.settings.tabSize) === 4 ? 4 : 2,
  };
  saveDb(db);
  res.json({ settings: db.student.settings });
});

app.post('/api/student/reset-progress', (_req, res) => {
  db.student.completedIds = [];
  db.student.bookmarks = [];
  db.student.notes = {};
  db.student.drafts = {};
  db.student.history = [];
  saveDb(db);
  res.json({ student: db.student });
});

// ─── Teacher / Admin Authentication ────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  if (username !== db.admin.username || !verifyPassword(password, db.admin.passwordHash)) {
    return res.status(401).json({ error: 'Invalid teacher/admin credentials.' });
  }
  const token = signToken(
    { role: 'admin', username: db.admin.username, displayName: db.admin.displayName },
    db.admin.sessionSecret
  );
  res.json({
    token,
    user: { username: db.admin.username, displayName: db.admin.displayName, role: 'admin' },
  });
});

app.get('/api/auth/me', (req, res) => {
  const admin = isAdminRequest(req);
  if (!admin) return res.status(401).json({ authenticated: false });
  res.json({
    authenticated: true,
    user: { username: admin.username, displayName: admin.displayName, role: 'admin' },
  });
});

app.post('/api/auth/change-password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (!verifyPassword(currentPassword, db.admin.passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  db.admin.passwordHash = hashPassword(newPassword);
  saveDb(db);
  res.json({ updated: true });
});

// ─── Protected Teacher / Admin CRUD ────────────────────────────────────
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const workspace = scanWorkspace();
  res.json({
    technologies: [...db.technologies].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    days: [...db.days].sort((a, b) => a.techId.localeCompare(b.techId) || a.dayNumber - b.dayNumber),
    tasks: [...db.tasks].sort((a, b) => a.dayNumber - b.dayNumber || (a.order ?? 99) - (b.order ?? 99)),
    workspace,
    previews: listActivePreviews(),
  });
});

// Technologies CRUD
app.post('/api/admin/technologies', requireAdmin, (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Technology name is required.' });
  const baseSlug = slugify(req.body?.slug || name) || makeId('tech');
  if (db.technologies.some((t) => t.id === baseSlug || t.slug === baseSlug)) {
    return res.status(409).json({ error: `Technology "${name}" already exists.` });
  }
  const tech = {
    id: baseSlug,
    slug: baseSlug,
    name,
    shortName: String(req.body?.shortName || name.slice(0, 2)).toUpperCase().slice(0, 3),
    category: String(req.body?.category || 'General Track').trim(),
    description: String(req.body?.description || `Daily coding tasks and projects for ${name}.`).trim(),
    color: String(req.body?.color || '#b8f45b'),
    lightColor: String(req.body?.lightColor || '#4d7c0f'),
    linkedFolder: req.body?.linkedFolder ? String(req.body.linkedFolder).trim() : null,
    order: Number(req.body?.order) || db.technologies.length + 1,
    createdAt: new Date().toISOString(),
  };
  db.technologies.push(tech);
  saveDb(db);
  res.status(201).json({ technology: tech });
});

app.put('/api/admin/technologies/:id', requireAdmin, (req, res) => {
  const idx = db.technologies.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Technology not found.' });
  const existing = db.technologies[idx];
  const updated = {
    ...existing,
    name: String(req.body?.name ?? existing.name).trim() || existing.name,
    shortName: String(req.body?.shortName ?? existing.shortName).toUpperCase().slice(0, 3),
    category: String(req.body?.category ?? existing.category).trim(),
    description: String(req.body?.description ?? existing.description).trim(),
    color: String(req.body?.color ?? existing.color),
    lightColor: String(req.body?.lightColor ?? existing.lightColor),
    linkedFolder: req.body?.linkedFolder === '' ? null : (req.body?.linkedFolder ?? existing.linkedFolder),
    order: Number(req.body?.order ?? existing.order) || existing.order,
  };
  db.technologies[idx] = updated;
  saveDb(db);
  res.json({ technology: updated });
});

app.delete('/api/admin/technologies/:id', requireAdmin, (req, res) => {
  const id = req.params.id;
  if (!db.technologies.some((t) => t.id === id)) {
    return res.status(404).json({ error: 'Technology not found.' });
  }
  db.technologies = db.technologies.filter((t) => t.id !== id);
  db.days = db.days.filter((d) => d.techId !== id);
  db.tasks = db.tasks.filter((t) => t.techId !== id);
  saveDb(db);
  res.json({ deleted: id });
});

// Days CRUD
app.post('/api/admin/days', requireAdmin, (req, res) => {
  const techId = String(req.body?.techId || '').trim();
  const dayNumber = Number(req.body?.dayNumber);
  if (!techId || !db.technologies.some((t) => t.id === techId)) {
    return res.status(400).json({ error: 'Valid technology is required.' });
  }
  if (!Number.isInteger(dayNumber) || dayNumber < 1) {
    return res.status(400).json({ error: 'Day number must be a positive integer.' });
  }
  if (db.days.some((d) => d.techId === techId && d.dayNumber === dayNumber)) {
    return res.status(409).json({ error: `Day ${dayNumber} already exists for this technology.` });
  }
  const day = {
    id: makeId('day'),
    techId,
    dayNumber,
    title: String(req.body?.title || `Day ${dayNumber} Practice`).trim(),
    description: String(req.body?.description || '').trim(),
    published: req.body?.published !== false,
  };
  db.days.push(day);
  saveDb(db);
  res.status(201).json({ day });
});

app.put('/api/admin/days/:id', requireAdmin, (req, res) => {
  const idx = db.days.findIndex((d) => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Day not found.' });
  const existing = db.days[idx];
  const nextDayNum = req.body?.dayNumber !== undefined ? Number(req.body.dayNumber) : existing.dayNumber;
  if (!Number.isInteger(nextDayNum) || nextDayNum < 1) {
    return res.status(400).json({ error: 'Day number must be a positive integer.' });
  }
  const oldNum = existing.dayNumber;
  const updated = {
    ...existing,
    dayNumber: nextDayNum,
    title: String(req.body?.title ?? existing.title).trim() || existing.title,
    description: String(req.body?.description ?? existing.description).trim(),
    published: req.body?.published !== undefined ? Boolean(req.body.published) : existing.published,
  };
  db.days[idx] = updated;
  if (oldNum !== nextDayNum) {
    db.tasks = db.tasks.map((t) =>
      t.techId === existing.techId && t.dayNumber === oldNum ? { ...t, dayNumber: nextDayNum } : t
    );
  }
  saveDb(db);
  res.json({ day: updated });
});

app.delete('/api/admin/days/:id', requireAdmin, (req, res) => {
  const day = db.days.find((d) => d.id === req.params.id);
  if (!day) return res.status(404).json({ error: 'Day not found.' });
  db.days = db.days.filter((d) => d.id !== req.params.id);
  db.tasks = db.tasks.filter((t) => !(t.techId === day.techId && t.dayNumber === day.dayNumber));
  saveDb(db);
  res.json({ deleted: req.params.id });
});

// Tasks CRUD
app.post('/api/admin/tasks', requireAdmin, (req, res) => {
  const b = req.body || {};
  const techId = String(b.techId || '').trim();
  const title = String(b.title || '').trim();
  const dayNumber = Math.max(1, Number(b.dayNumber) || 1);
  if (!techId || !db.technologies.some((t) => t.id === techId)) {
    return res.status(400).json({ error: 'Please select a valid technology.' });
  }
  if (!title) return res.status(400).json({ error: 'Task title is required.' });

  // Automatically create the day entry if teacher assigns a task to a new day
  if (!db.days.some((d) => d.techId === techId && d.dayNumber === dayNumber)) {
    db.days.push({
      id: makeId('day'),
      techId,
      dayNumber,
      title: `Day ${dayNumber} Practice`,
      description: 'Assigned daily coding exercises.',
      published: true,
    });
  }

  const ts = new Date().toISOString();
  const sameDayCount = db.tasks.filter((t) => t.techId === techId && t.dayNumber === dayNumber).length;
  const task = {
    id: `${slugify(techId)}-d${dayNumber}-${makeId('t')}`,
    techId,
    dayNumber,
    order: Number(b.order) || sameDayCount + 1,
    title,
    description: String(b.description || '').trim(),
    question: String(b.question || '').trim(),
    requirements: Array.isArray(b.requirements)
      ? b.requirements.map((r) => String(r).trim()).filter(Boolean)
      : String(b.requirements || '')
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean),
    difficulty: ['Easy', 'Medium', 'Hard'].includes(b.difficulty) ? b.difficulty : 'Easy',
    language: String(b.language || techId || 'javascript'),
    starterCode: String(b.starterCode ?? ''),
    expectedOutput: String(b.expectedOutput ?? ''),
    solution: String(b.solution ?? ''),
    hints: Array.isArray(b.hints)
      ? b.hints.map((h) => String(h).trim()).filter(Boolean)
      : String(b.hints || '')
          .split('\n')
          .map((h) => h.trim())
          .filter(Boolean),
    published: b.published !== false,
    createdAt: ts,
    updatedAt: ts,
  };
  db.tasks.push(task);
  saveDb(db);
  res.status(201).json({ task });
});

app.put('/api/admin/tasks/:id', requireAdmin, (req, res) => {
  const idx = db.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found.' });
  const existing = db.tasks[idx];
  const b = req.body || {};
  const nextTechId = b.techId ? String(b.techId).trim() : existing.techId;
  const nextDayNum = b.dayNumber !== undefined ? Math.max(1, Number(b.dayNumber) || 1) : existing.dayNumber;

  if (!db.days.some((d) => d.techId === nextTechId && d.dayNumber === nextDayNum)) {
    db.days.push({
      id: makeId('day'),
      techId: nextTechId,
      dayNumber: nextDayNum,
      title: `Day ${nextDayNum} Practice`,
      description: 'Assigned daily coding exercises.',
      published: true,
    });
  }

  const updated = {
    ...existing,
    techId: nextTechId,
    dayNumber: nextDayNum,
    order: b.order !== undefined ? Number(b.order) || existing.order : existing.order,
    title: String(b.title ?? existing.title).trim() || existing.title,
    description: String(b.description ?? existing.description).trim(),
    question: String(b.question ?? existing.question).trim(),
    requirements: Array.isArray(b.requirements)
      ? b.requirements.map((r) => String(r).trim()).filter(Boolean)
      : typeof b.requirements === 'string'
        ? b.requirements.split('\n').map((r) => r.trim()).filter(Boolean)
        : existing.requirements,
    difficulty: ['Easy', 'Medium', 'Hard'].includes(b.difficulty) ? b.difficulty : existing.difficulty,
    language: String(b.language ?? existing.language),
    starterCode: b.starterCode !== undefined ? String(b.starterCode) : existing.starterCode,
    expectedOutput: b.expectedOutput !== undefined ? String(b.expectedOutput) : existing.expectedOutput,
    solution: b.solution !== undefined ? String(b.solution) : existing.solution,
    hints: Array.isArray(b.hints)
      ? b.hints.map((h) => String(h).trim()).filter(Boolean)
      : typeof b.hints === 'string'
        ? b.hints.split('\n').map((h) => h.trim()).filter(Boolean)
        : existing.hints,
    published: b.published !== undefined ? Boolean(b.published) : existing.published,
    updatedAt: new Date().toISOString(),
  };
  db.tasks[idx] = updated;
  saveDb(db);
  res.json({ task: updated });
});

app.delete('/api/admin/tasks/:id', requireAdmin, (req, res) => {
  if (!db.tasks.some((t) => t.id === req.params.id)) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  db.tasks = db.tasks.filter((t) => t.id !== req.params.id);
  saveDb(db);
  res.json({ deleted: req.params.id });
});

// Unknown API route handler
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve built frontend when dist/ exists (production mode)
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    const indexHtml = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexHtml)) {
      return res.sendFile(indexHtml);
    }
    next();
  });
}

// Express error handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(500).json({ error: 'Internal server error.' });
});

const server = app.listen(PORT, HOST, () => {
  console.log(`\n  CodeRoom API running at http://${HOST}:${PORT}`);
  console.log(`  Workspace root: ${WORKSPACE_ROOT}`);
  console.log(`  Admin username: ${db.admin.username} (initial default password: ${process.env.ADMIN_PASSWORD || 'CodeRoom@2026'})\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the existing process or set PORT=<freePort>.`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\nReceived ${signal}, shutting down CodeRoom API gracefully...`);
  stopAllPreviews();
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
