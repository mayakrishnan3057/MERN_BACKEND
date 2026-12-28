import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import {
  Film,
  FolderOpen,
  Bookmark,
  Settings,
  Plus,
  Copy,
  Check,
  Trash2,
  Eye,
  Star,
  MessageSquare,
  ExternalLink,
  Sparkles,
  Globe,
  Lock,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import { CATEGORIES, formatCompactNumber, formatDurationShort } from '../lib/constants'
import VideoCard from '../components/VideoCard'
import VideoPlayerModal from '../components/VideoPlayerModal'
import PublishVideoModal from '../components/PublishVideoModal'

const AVATAR_SWATCHES = ['#8B5CF6', '#06B6D4', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#6366F1']

export default function DashboardPage() {
  const { user, updateUser, refreshUser } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const [tab, setTab] = useState(params.get('tab') || 'projects')
  const [projects, setProjects] = useState([])
  const [myVideos, setMyVideos] = useState([])
  const [savedVideos, setSavedVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [showPublish, setShowPublish] = useState(false)
  const [activeVideo, setActiveVideo] = useState(null)

  // Settings form
  const [form, setForm] = useState({
    name: user?.name || '',
    role: user?.role || 'editor',
    specialty: user?.specialty || 'Cinematic',
    headline: user?.headline || '',
    bio: user?.bio || '',
    location: user?.location || '',
    hourlyRate: user?.hourlyRate || 45,
    turnaround: user?.turnaround || '24-48 hrs',
    availability: user?.availability || 'Available',
    avatarColor: user?.avatarColor || '#8B5CF6',
    skillsText: (user?.skills || []).join(', '),
    softwareText: (user?.software || []).join(', '),
  })
  const [savingProfile, setSavingProfile] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [pRes, vRes, bRes] = await Promise.all([
        api.listProjects(),
        api.listVideos({ mine: 'true' }),
        api.listVideos({ bookmarked: 'true' }),
      ])
      setProjects(pRes.projects)
      setMyVideos(vRes.videos)
      setSavedVideos(bRes.videos)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadData()
    refreshUser()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const switchTab = (next) => {
    setTab(next)
    setParams({ tab: next })
  }

  const copyId = async () => {
    if (!user?.editorId) return
    await navigator.clipboard.writeText(user.editorId)
    setCopied(true)
    toast.success(`Copied unique ID ${user.editorId}`)
    setTimeout(() => setCopied(false), 1800)
  }

  const handleDeleteProject = async (id) => {
    try {
      await api.deleteProject(id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
      toast.info('Project deleted.')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDeleteVideo = async (id) => {
    try {
      await api.deleteVideo(id)
      setMyVideos((prev) => prev.filter((v) => v.id !== id))
      toast.info('Published video deleted.')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleToggleVisibility = async (video) => {
    const nextVis = video.visibility === 'public' ? 'unlisted' : 'public'
    try {
      const res = await api.updateVideo(video.id, { visibility: nextVis })
      setMyVideos((prev) => prev.map((v) => (v.id === video.id ? res.video : v)))
      toast.success(`Video set to ${nextVis}.`)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      await updateUser({
        name: form.name,
        role: form.role,
        specialty: form.specialty,
        headline: form.headline,
        bio: form.bio,
        location: form.location,
        hourlyRate: Number(form.hourlyRate) || 0,
        turnaround: form.turnaround,
        availability: form.availability,
        avatarColor: form.avatarColor,
        skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        software: form.softwareText.split(',').map((s) => s.trim()).filter(Boolean),
      })
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSavingProfile(false)
    }
  }

  const handleLike = async (video) => {
    try {
      const res = await api.toggleVideoLike(video.id)
      const updater = (arr) => arr.map((v) => (v.id === video.id ? { ...v, isLiked: res.isLiked, likesCount: res.likesCount } : v))
      setMyVideos(updater)
      setSavedVideos(updater)
      setActiveVideo((cur) => (cur && cur.id === video.id ? { ...cur, isLiked: res.isLiked, likesCount: res.likesCount } : cur))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleBookmark = async (video) => {
    try {
      const res = await api.toggleVideoBookmark(video.id)
      if (!res.isBookmarked) setSavedVideos((prev) => prev.filter((v) => v.id !== video.id))
      setMyVideos((prev) => prev.map((v) => (v.id === video.id ? { ...v, isBookmarked: res.isBookmarked } : v)))
      toast.success(res.isBookmarked ? 'Saved.' : 'Removed from bookmarks.')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Creator Dashboard</h1>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-zinc-400">
            <span>Signed in as <span className="text-white font-medium">{user?.name}</span></span>
            <button
              onClick={copyId}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-violet-500/15 border border-violet-500/30 text-xs font-mono-code text-violet-200 hover:bg-violet-500/25"
            >
              {user?.editorId}
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            </button>
            <Link to={`/editors/${user?.editorId}`} className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:underline">
              View Public Portfolio <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowPublish(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-xs font-semibold text-white"
          >
            <Plus className="w-4 h-4 text-cyan-300" /> Publish Video
          </button>
          <Link
            to="/studio"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-xs font-semibold text-white"
          >
            <Film className="w-4 h-4" /> New Studio Project
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Studio Projects', value: projects.length, icon: FolderOpen, color: 'text-violet-400' },
          { label: 'Published Videos', value: myVideos.length, icon: Film, color: 'text-cyan-400' },
          { label: 'Total Views', value: formatCompactNumber(user?.totalViews || myVideos.reduce((s, v) => s + (v.views || 0), 0)), icon: Eye, color: 'text-emerald-400' },
          { label: 'Avg Rating', value: user?.avgRating > 0 ? user.avgRating.toFixed(1) : '—', icon: Star, color: 'text-amber-400' },
          { label: 'Unread Messages', value: user?.unreadMessages || 0, icon: MessageSquare, color: 'text-pink-400', link: '/messages' },
        ].map((k) => {
          const Icon = k.icon
          const content = (
            <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] hover:border-white/15 p-4 transition-colors">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>{k.label}</span>
                <Icon className={`w-4 h-4 ${k.color}`} />
              </div>
              <div className="font-display font-bold text-2xl text-white mt-2">{k.value}</div>
            </div>
          )
          return k.link ? <Link key={k.label} to={k.link}>{content}</Link> : <div key={k.label}>{content}</div>
        })}
      </div>

      {/* Tabs */}
      <div className="border-b border-white/[0.08] flex gap-6 overflow-x-auto">
        {[
          { id: 'projects', label: `My Projects (${projects.length})`, icon: FolderOpen },
          { id: 'videos', label: `Published (${myVideos.length})`, icon: Film },
          { id: 'saved', label: `Saved (${savedVideos.length})`, icon: Bookmark },
          { id: 'settings', label: 'Profile Settings', icon: Settings },
        ].map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              onClick={() => switchTab(t.id)}
              className={`pb-3 inline-flex items-center gap-2 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                tab === t.id ? 'border-cyan-400 text-white' : 'border-transparent text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          )
        })}
      </div>

      {loading && tab !== 'settings' ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
        </div>
      ) : tab === 'projects' ? (
        projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((p) => (
              <div key={p.id} className="rounded-2xl bg-[#12141B] border border-white/[0.08] overflow-hidden flex flex-col">
                <div className="h-32 relative p-3 flex flex-col justify-between" style={{ background: p.thumbnailStyle }}>
                  <div className="flex justify-between">
                    <span className="px-2 py-0.5 rounded bg-black/55 text-[10px] font-mono-code text-white">
                      {p.aspectRatio} • {p.resolution}p
                    </span>
                    {p.sourceType === 'reference' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-violet-600/80 text-[10px] font-semibold text-white">
                        <Sparkles className="w-2.5 h-2.5" /> AI Match
                      </span>
                    )}
                  </div>
                  <span className="self-end px-1.5 py-0.5 rounded bg-black/60 text-[10px] font-mono-code text-white">
                    {formatDurationShort(p.duration)}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-display font-semibold text-base text-white truncate">{p.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2 flex-1">{p.description || 'Saved timeline project.'}</p>
                  <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                    <button
                      onClick={() => navigate(`/studio/${p.id}`)}
                      className="flex-1 py-2 rounded-xl bg-violet-600/85 hover:bg-violet-500 text-xs font-semibold text-white transition-colors"
                    >
                      Open in Studio
                    </button>
                    <button
                      onClick={() => handleDeleteProject(p.id)}
                      className="p-2 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-12 text-center space-y-3">
            <h3 className="font-display font-semibold text-white">No saved projects yet</h3>
            <p className="text-sm text-zinc-400">Open the Video Studio or Reference AI Edit and hit Save to keep drafts in the cloud.</p>
            <div className="flex justify-center gap-2 pt-2">
              <Link to="/studio" className="px-4 py-2 rounded-xl bg-violet-600 text-xs font-semibold text-white">Open Studio</Link>
              <Link to="/reference-edit" className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white">Reference AI</Link>
            </div>
          </div>
        )
      ) : tab === 'videos' ? (
        myVideos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myVideos.map((v) => (
              <div key={v.id} className="space-y-2">
                <VideoCard video={v} onPlay={setActiveVideo} onLike={handleLike} onBookmark={handleBookmark} />
                <div className="flex items-center justify-between px-2 text-xs">
                  <button
                    onClick={() => handleToggleVisibility(v)}
                    className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white"
                  >
                    {v.visibility === 'public' ? <Globe className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                    {v.visibility === 'public' ? 'Public' : 'Unlisted'}
                  </button>
                  <button onClick={() => handleDeleteVideo(v.id)} className="inline-flex items-center gap-1 text-zinc-400 hover:text-rose-400">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-12 text-center space-y-3">
            <h3 className="font-display font-semibold text-white">Publish your first portfolio video</h3>
            <p className="text-sm text-zinc-400">Showcase your edits on the Discover feed and your public profile.</p>
            <button onClick={() => setShowPublish(true)} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-xs font-semibold text-white">
              Publish Video
            </button>
          </div>
        )
      ) : tab === 'saved' ? (
        savedVideos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedVideos.map((v) => (
              <VideoCard key={v.id} video={v} onPlay={setActiveVideo} onLike={handleLike} onBookmark={handleBookmark} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-12 text-center text-sm text-zinc-400">
            No bookmarked videos yet. Explore the showcase to save inspiration!
          </div>
        )
      ) : (
        <form onSubmit={handleSaveProfile} className="max-w-3xl rounded-2xl bg-[#12141B] border border-white/[0.08] p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-zinc-300">Display Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-zinc-300">Account Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-sm text-white"
              >
                <option value="editor">Video Editor</option>
                <option value="client">Client / Brand</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Primary Specialty</label>
              <select
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-sm text-white"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Availability</label>
              <select
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
                className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-sm text-white"
              >
                <option value="Available">Available</option>
                <option value="Busy">Busy</option>
                <option value="Booked">Booked</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-300">Profile Headline</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-300">Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-zinc-300">Hourly Rate (USD)</label>
              <input
                type="number"
                min={0}
                value={form.hourlyRate}
                onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Typical Turnaround</label>
              <input
                type="text"
                value={form.turnaround}
                onChange={(e) => setForm({ ...form, turnaround: e.target.value })}
                placeholder="24-48 hrs"
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-zinc-300">Skills (comma separated)</label>
              <input
                type="text"
                value={form.skillsText}
                onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300">Software (comma separated)</label>
              <input
                type="text"
                value={form.softwareText}
                onChange={(e) => setForm({ ...form, softwareText: e.target.value })}
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-300">Avatar Accent Color</label>
            <div className="mt-2 flex gap-2">
              {AVATAR_SWATCHES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setForm({ ...form, avatarColor: c })}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${
                    form.avatarColor === c ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-sm font-semibold text-white disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      <PublishVideoModal
        open={showPublish}
        onClose={() => setShowPublish(false)}
        onPublished={(vid) => setMyVideos((prev) => [vid, ...prev])}
      />
      <VideoPlayerModal video={activeVideo} onClose={() => setActiveVideo(null)} onLike={handleLike} onBookmark={handleBookmark} />
    </div>
  )
}
