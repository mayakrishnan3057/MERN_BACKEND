import { useEffect, useState, useRef, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  Send,
  Search,
  MessageSquare,
  Plus,
  Briefcase,
  Trash2,
  X,
  BadgeCheck,
  ExternalLink,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getInitials } from '../lib/constants'

export default function MessagesPage() {
  const { user, refreshUser } = useAuth()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const endRef = useRef(null)

  const [conversations, setConversations] = useState([])
  const [activeConvId, setActiveConvId] = useState(params.get('c') ? Number(params.get('c')) : null)
  const [activeConv, setActiveConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')
  const [sending, setSending] = useState(false)

  // New conversation modal
  const [showNew, setShowNew] = useState(false)
  const [newRecipient, setNewRecipient] = useState('')
  const [editorList, setEditorList] = useState([])

  // Project brief attachment
  const [showBrief, setShowBrief] = useState(false)
  const [brief, setBrief] = useState({ title: '', budget: '', aspectRatio: '9:16', deadline: '' })

  const loadConversations = useCallback(async () => {
    try {
      const data = await api.listConversations()
      setConversations(data.conversations)
      if (!activeConvId && data.conversations.length > 0 && !params.get('c')) {
        setActiveConvId(data.conversations[0].id)
      }
    } catch (err) {
      toast.error(err.message)
    }
  }, [activeConvId, params, toast])

  const loadThread = useCallback(async (cid) => {
    if (!cid) return
    try {
      const data = await api.getConversation(cid)
      setActiveConv(data.conversation)
      setMessages(data.messages)
      setConversations((prev) => prev.map((c) => (c.id === cid ? { ...c, unreadCount: 0 } : c)))
      refreshUser()
    } catch (err) {
      toast.error(err.message)
    }
  }, [refreshUser, toast])

  useEffect(() => {
    loadConversations()
    api.listEditors({ includeClients: 'true' }).then((d) => setEditorList(d.editors.filter((e) => e.id !== user?.id))).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (activeConvId) {
      loadThread(activeConvId)
      setParams({ c: String(activeConvId) }, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConvId])

  // Light polling for real-time inbox feel
  useEffect(() => {
    const iv = setInterval(() => {
      if (activeConvId) {
        api.getConversation(activeConvId).then((d) => setMessages(d.messages)).catch(() => {})
      }
      api.listConversations().then((d) => setConversations(d.conversations)).catch(() => {})
    }, 4000)
    return () => clearInterval(iv)
  }, [activeConvId])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!text.trim() || !activeConvId) return
    setSending(true)
    try {
      const briefPayload =
        showBrief && brief.title.trim()
          ? { title: brief.title.trim(), budget: brief.budget.trim() || 'TBD', aspectRatio: brief.aspectRatio, deadline: brief.deadline.trim() || 'Flexible' }
          : null

      const res = await api.sendMessage(activeConvId, { body: text.trim(), briefData: briefPayload })
      setMessages((prev) => [...prev, res.message])
      setText('')
      if (briefPayload) {
        setShowBrief(false)
        setBrief({ title: '', budget: '', aspectRatio: '9:16', deadline: '' })
      }
      loadConversations()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleDeleteMessage = async (mid) => {
    try {
      await api.deleteMessage(mid)
      setMessages((prev) => prev.filter((m) => m.id !== mid))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleStartNew = async (recipient) => {
    try {
      const res = await api.startConversation(recipient)
      setShowNew(false)
      setNewRecipient('')
      await loadConversations()
      setActiveConvId(res.conversationId)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const filteredConvs = conversations.filter(
    (c) =>
      c.peer.name.toLowerCase().includes(search.toLowerCase()) ||
      c.peer.editorId.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="h-[calc(100vh-4rem)] max-w-7xl mx-auto px-0 sm:px-6 py-0 sm:py-6 flex flex-col">
      <div className="flex-1 min-h-0 flex rounded-none sm:rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0F1117]">
        {/* Left Conversation Sidebar */}
        <aside className={`${activeConvId ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r border-white/[0.08] flex-col bg-[#0C0E13] shrink-0`}>
          <div className="p-4 border-b border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="font-display font-bold text-lg text-white">Messages</h1>
              <button
                onClick={() => setShowNew(true)}
                className="p-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white"
                title="Start New Conversation"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or ID..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredConvs.length > 0 ? (
              filteredConvs.map((c) => {
                const active = c.id === activeConvId
                return (
                  <button
                    key={c.id}
                    onClick={() => setActiveConvId(c.id)}
                    className={`w-full p-3.5 border-b border-white/[0.05] flex items-start gap-3 text-left transition-colors ${
                      active ? 'bg-violet-500/15' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white"
                        style={{ backgroundColor: c.peer.avatarColor || '#8B5CF6' }}
                      >
                        {getInitials(c.peer.name)}
                      </div>
                      {c.peer.availability === 'Available' && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0C0E13]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white truncate">{c.peer.name}</span>
                        {c.unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-violet-500 text-[10px] font-bold text-white leading-none">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono-code text-cyan-300/80">{c.peer.editorId}</div>
                      <div className="text-xs text-zinc-400 truncate mt-1">
                        {c.lastMessage ? c.lastMessage.body : 'Start the conversation...'}
                      </div>
                    </div>
                  </button>
                )
              })
            ) : (
              <div className="p-8 text-center text-xs text-zinc-500 space-y-2">
                <MessageSquare className="w-7 h-7 mx-auto text-zinc-600" />
                <div>No conversations yet.</div>
                <button onClick={() => setShowNew(true)} className="text-cyan-300 hover:underline">
                  Start your first chat
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Right Chat Thread */}
        <section className={`${activeConvId ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0`}>
          {activeConv ? (
            <>
              {/* Thread Header */}
              <div className="h-16 px-4 border-b border-white/[0.08] bg-[#12151E] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button onClick={() => setActiveConvId(null)} className="md:hidden text-xs text-zinc-400 hover:text-white">
                    ← Back
                  </button>
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: activeConv.peer.avatarColor || '#8B5CF6' }}
                  >
                    {getInitials(activeConv.peer.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-white truncate">
                      {activeConv.peer.name}
                      {activeConv.peer.verified && <BadgeCheck className="w-4 h-4 text-cyan-400 shrink-0" />}
                    </div>
                    <div className="text-[11px] text-zinc-400 font-mono-code">
                      {activeConv.peer.editorId} • Responds {activeConv.peer.responseTime || 'fast'}
                    </div>
                  </div>
                </div>
                <Link
                  to={`/editors/${activeConv.peer.editorId}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/10 text-xs font-medium text-white shrink-0"
                >
                  Portfolio <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                {messages.map((m) => {
                  const mine = m.senderId === user?.id
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'} group`}>
                      <div className={`max-w-[80%] sm:max-w-[68%] space-y-1.5`}>
                        <div
                          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed relative ${
                            mine
                              ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-br-sm'
                              : 'bg-[#191D28] border border-white/[0.08] text-zinc-100 rounded-bl-sm'
                          }`}
                        >
                          {m.briefData && (
                            <div className="mb-2.5 p-3 rounded-xl bg-black/35 border border-white/15 space-y-1 text-xs">
                              <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
                                <Briefcase className="w-3.5 h-3.5" /> Project Brief: {m.briefData.title}
                              </div>
                              <div className="flex flex-wrap gap-3 text-[11px] text-zinc-300">
                                <span>Budget: <b>{m.briefData.budget}</b></span>
                                <span>Ratio: <b>{m.briefData.aspectRatio}</b></span>
                                <span>Deadline: <b>{m.briefData.deadline}</b></span>
                              </div>
                            </div>
                          )}
                          <p className="whitespace-pre-wrap break-words">{m.body}</p>
                        </div>
                        <div className={`flex items-center gap-2 text-[10px] text-zinc-500 ${mine ? 'justify-end' : 'justify-start'}`}>
                          <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {mine && (
                            <button
                              onClick={() => handleDeleteMessage(m.id)}
                              className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition-opacity"
                              title="Delete message"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={endRef} />
              </div>

              {/* Composer */}
              <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-white/[0.08] bg-[#12151E] space-y-2.5 shrink-0">
                {showBrief && (
                  <div className="p-3 rounded-xl bg-black/40 border border-cyan-500/30 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={brief.title}
                      onChange={(e) => setBrief({ ...brief, title: e.target.value })}
                      placeholder="Project brief title"
                      className="col-span-2 sm:col-span-1 px-2.5 py-1.5 rounded-lg bg-[#0D0F14] border border-white/10 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={brief.budget}
                      onChange={(e) => setBrief({ ...brief, budget: e.target.value })}
                      placeholder="Budget (e.g. $250)"
                      className="px-2.5 py-1.5 rounded-lg bg-[#0D0F14] border border-white/10 text-xs text-white"
                    />
                    <select
                      value={brief.aspectRatio}
                      onChange={(e) => setBrief({ ...brief, aspectRatio: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0D0F14] border border-white/10 text-xs text-white"
                    >
                      <option value="16:9">16:9</option>
                      <option value="9:16">9:16</option>
                      <option value="1:1">1:1</option>
                    </select>
                    <input
                      type="text"
                      value={brief.deadline}
                      onChange={(e) => setBrief({ ...brief, deadline: e.target.value })}
                      placeholder="Deadline (e.g. 3 days)"
                      className="px-2.5 py-1.5 rounded-lg bg-[#0D0F14] border border-white/10 text-xs text-white"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBrief((b) => !b)}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      showBrief ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300' : 'bg-white/[0.05] border-white/10 text-zinc-400 hover:text-white'
                    }`}
                    title="Attach Project Brief"
                  >
                    <Briefcase className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write a message..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                  <button
                    type="submit"
                    disabled={sending || !text.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white disabled:opacity-40"
                  >
                    <Send className="w-4 h-4" /> <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
              <MessageSquare className="w-10 h-10 text-zinc-600" />
              <div className="font-display font-semibold text-lg text-white">Select a conversation</div>
              <p className="text-sm text-zinc-400 max-w-sm">
                Message any editor directly by name or unique Editor ID and attach project briefs.
              </p>
              <button
                onClick={() => setShowNew(true)}
                className="mt-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white"
              >
                New Conversation
              </button>
            </div>
          )}
        </section>
      </div>

      {/* New Conversation Modal */}
      {showNew && (
        <div className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowNew(false)}>
          <div className="w-full max-w-md rounded-2xl bg-[#12141C] border border-white/10 p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-white">Start New Message</h3>
              <button onClick={() => setShowNew(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (newRecipient.trim()) handleStartNew(newRecipient.trim())
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newRecipient}
                onChange={(e) => setNewRecipient(e.target.value)}
                placeholder="Enter Editor ID (e.g. VD-10482)"
                className="flex-1 px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-white font-mono-code"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-violet-600 text-xs font-semibold text-white">
                Start
              </button>
            </form>

            <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Or pick a creator</div>
            <div className="max-h-60 overflow-y-auto space-y-1.5">
              {editorList.map((ed) => (
                <button
                  key={ed.id}
                  onClick={() => handleStartNew(ed.id)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ backgroundColor: ed.avatarColor || '#8B5CF6' }}
                    >
                      {getInitials(ed.name)}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">{ed.name}</div>
                      <div className="text-[10px] font-mono-code text-cyan-300">{ed.editorId} • {ed.specialty}</div>
                    </div>
                  </div>
                  <MessageSquare className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
