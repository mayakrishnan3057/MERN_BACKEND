import express from 'express'
import { db, safeJsonParse } from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.get('/conversations', requireAuth, (req, res) => {
  try {
    const uid = req.user.id
    const rows = db.prepare(`
      SELECT c.*,
        u.id as peer_id, u.editor_id as peer_editor_id, u.name as peer_name,
        u.avatar_color as peer_avatar_color, u.role as peer_role,
        u.specialty as peer_specialty, u.availability as peer_availability,
        u.verified as peer_verified,
        (SELECT body FROM messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) as last_body,
        (SELECT sender_id FROM messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) as last_sender_id,
        (SELECT created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) as last_created_at,
        (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.sender_id != ? AND m.read_at IS NULL) as unread_count
      FROM conversations c
      JOIN users u ON u.id = CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END
      WHERE c.user1_id = ? OR c.user2_id = ?
      ORDER BY COALESCE(last_created_at, c.last_message_at) DESC
    `).all(uid, uid, uid, uid)

    res.json({
      conversations: rows.map((r) => ({
        id: r.id,
        peer: {
          id: r.peer_id,
          editorId: r.peer_editor_id,
          name: r.peer_name,
          avatarColor: r.peer_avatar_color,
          role: r.peer_role,
          specialty: r.peer_specialty,
          availability: r.peer_availability,
          verified: Boolean(r.peer_verified),
        },
        lastMessage: r.last_body
          ? { body: r.last_body, senderId: r.last_sender_id, createdAt: r.last_created_at }
          : null,
        unreadCount: Number(r.unread_count || 0),
        updatedAt: r.last_created_at || r.last_message_at,
      })),
    })
  } catch (err) {
    console.error('List conversations error:', err)
    res.status(500).json({ error: 'Failed to load conversations.' })
  }
})

router.post('/conversations', requireAuth, (req, res) => {
  try {
    const { recipientId } = req.body || {}
    let target

    if (typeof recipientId === 'string' && recipientId.toUpperCase().startsWith('VD-')) {
      target = db.prepare('SELECT id FROM users WHERE UPPER(editor_id) = UPPER(?)').get(recipientId.trim())
    } else {
      target = db.prepare('SELECT id FROM users WHERE id = ?').get(Number(recipientId))
    }

    if (!target) return res.status(404).json({ error: 'Recipient not found.' })
    if (target.id === req.user.id) return res.status(400).json({ error: 'Cannot start a conversation with yourself.' })

    const u1 = Math.min(req.user.id, target.id)
    const u2 = Math.max(req.user.id, target.id)

    let conv = db.prepare('SELECT * FROM conversations WHERE user1_id = ? AND user2_id = ?').get(u1, u2)
    if (!conv) {
      const result = db.prepare('INSERT INTO conversations (user1_id, user2_id) VALUES (?, ?)').run(u1, u2)
      conv = db.prepare('SELECT * FROM conversations WHERE id = ?').get(result.lastInsertRowid)
    }

    res.status(201).json({ conversationId: conv.id })
  } catch (err) {
    console.error('Create conversation error:', err)
    res.status(500).json({ error: 'Failed to start conversation.' })
  }
})

router.get('/conversations/:id', requireAuth, (req, res) => {
  const convId = Number(req.params.id)
  const conv = db.prepare('SELECT * FROM conversations WHERE id = ?').get(convId)
  if (!conv) return res.status(404).json({ error: 'Conversation not found.' })
  if (conv.user1_id !== req.user.id && conv.user2_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied.' })
  }

  // Mark incoming messages as read
  db.prepare('UPDATE messages SET read_at = CURRENT_TIMESTAMP WHERE conversation_id = ? AND sender_id != ? AND read_at IS NULL')
    .run(convId, req.user.id)

  const peerId = conv.user1_id === req.user.id ? conv.user2_id : conv.user1_id
  const peer = db.prepare('SELECT id, editor_id, name, avatar_color, role, specialty, availability, verified, response_time FROM users WHERE id = ?').get(peerId)

  const msgs = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY id ASC').all(convId).map((m) => ({
    id: m.id,
    conversationId: m.conversation_id,
    senderId: m.sender_id,
    body: m.body,
    briefData: safeJsonParse(m.brief_data, null),
    readAt: m.read_at,
    createdAt: m.created_at,
  }))

  res.json({
    conversation: {
      id: conv.id,
      peer: {
        id: peer.id,
        editorId: peer.editor_id,
        name: peer.name,
        avatarColor: peer.avatar_color,
        role: peer.role,
        specialty: peer.specialty,
        availability: peer.availability,
        verified: Boolean(peer.verified),
        responseTime: peer.response_time,
      },
    },
    messages: msgs,
  })
})

router.post('/conversations/:id', requireAuth, (req, res) => {
  const convId = Number(req.params.id)
  const { body, briefData = null } = req.body || {}
  if (!body || !body.trim()) {
    return res.status(400).json({ error: 'Message text cannot be empty.' })
  }

  const conv = db.prepare('SELECT * FROM conversations WHERE id = ?').get(convId)
  if (!conv) return res.status(404).json({ error: 'Conversation not found.' })
  if (conv.user1_id !== req.user.id && conv.user2_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied.' })
  }

  const result = db.prepare(`
    INSERT INTO messages (conversation_id, sender_id, body, brief_data)
    VALUES (?, ?, ?, ?)
  `).run(convId, req.user.id, body.trim(), briefData ? JSON.stringify(briefData) : null)

  db.prepare('UPDATE conversations SET last_message_at = CURRENT_TIMESTAMP WHERE id = ?').run(convId)
  const m = db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid)

  res.status(201).json({
    message: {
      id: m.id,
      conversationId: m.conversation_id,
      senderId: m.sender_id,
      body: m.body,
      briefData: safeJsonParse(m.brief_data, null),
      readAt: m.read_at,
      createdAt: m.created_at,
    },
  })
})

router.delete('/:messageId', requireAuth, (req, res) => {
  const mid = Number(req.params.messageId)
  const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(mid)
  if (!msg) return res.status(404).json({ error: 'Message not found.' })
  if (msg.sender_id !== req.user.id) return res.status(403).json({ error: 'Not authorized to delete this message.' })
  db.prepare('DELETE FROM messages WHERE id = ?').run(mid)
  res.json({ deleted: true })
})

export default router
