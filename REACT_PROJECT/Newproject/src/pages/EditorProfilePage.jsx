import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  BadgeCheck,
  Star,
  MapPin,
  Clock,
  MessageSquare,
  Copy,
  Check,
  UserPlus,
  UserCheck,
  Trash2,
  Eye,
  Film,
  Sparkles,
  CheckCircle2,
  Edit3,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatCompactNumber, getInitials } from '../lib/constants'
import VideoCard from '../components/VideoCard'
import VideoPlayerModal from '../components/VideoPlayerModal'

export default function EditorProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('videos')
  const [copied, setCopied] = useState(false)
  const [activeVideo, setActiveVideo] = useState(null)

  // Review form
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [projectType, setProjectType] = useState('Video Editing')
  const [submittingReview, setSubmittingReview] = useState(false)

  const loadProfile = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.getEditor(id)
      setData(res)
    } catch (err) {
      toast.error(err.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [id, toast])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const handleCopyId = async () => {
    if (!data?.editor) return
    await navigator.clipboard.writeText(data.editor.editorId)
    setCopied(true)
    toast.success(`Copied ${data.editor.editorId}`)
    setTimeout(() => setCopied(false), 1800)
  }

  const handleFollow = async () => {
    if (!user) return toast.info('Sign in to follow editors.')
    try {
      const res = await api.toggleFollow(data.editor.id)
      setData((prev) => ({
        ...prev,
        editor: { ...prev.editor, isFollowing: res.isFollowing, followerCount: res.followerCount },
      }))
      toast.success(res.isFollowing ? `Following ${data.editor.name}` : 'Unfollowed.')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleMessage = async () => {
    if (!user) {
      toast.info('Sign in to send a message.')
      return navigate(`/login?redirect=/editors/${id}`)
    }
    try {
      const res = await api.startConversation(data.editor.id)
      navigate(`/messages?c=${res.conversationId}`)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!user) {
      toast.info('Sign in to leave a review.')
      return navigate(`/login?redirect=/editors/${id}`)
    }
    if (!reviewComment.trim()) return toast.error('Please write a short review.')
    setSubmittingReview(true)
    try {
      const res = await api.submitReview({
        editorId: data.editor.id,
        rating,
        title: reviewTitle,
        comment: reviewComment,
        projectType,
      })
      toast.success('Review published!')
      setReviewTitle('')
      setReviewComment('')
      setRating(5)
      setData((prev) => {
        const filtered = prev.reviews.filter((r) => r.authorId !== user.id)
        const nextReviews = [res.review, ...filtered]
        const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        nextReviews.forEach((r) => {
          if (dist[r.rating] !== undefined) dist[r.rating]++
        })
        return {
          ...prev,
          editor: { ...prev.editor, avgRating: res.avgRating, reviewCount: res.reviewCount },
          reviews: nextReviews,
          ratingDistribution: dist,
        }
      })
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmittingReview(false)
    }
  }

  const handleDeleteReview = async (reviewId) => {
    try {
      const res = await api.deleteReview(reviewId)
      toast.info('Review deleted.')
      setData((prev) => ({
        ...prev,
        editor: { ...prev.editor, avgRating: res.avgRating, reviewCount: res.reviewCount },
        reviews: prev.reviews.filter((r) => r.id !== reviewId),
      }))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleLike = async (video) => {
    if (!user) return toast.info('Sign in to like videos.')
    try {
      const res = await api.toggleVideoLike(video.id)
      setData((prev) => ({
        ...prev,
        videos: prev.videos.map((v) => (v.id === video.id ? { ...v, isLiked: res.isLiked, likesCount: res.likesCount } : v)),
      }))
      setActiveVideo((cur) => (cur && cur.id === video.id ? { ...cur, isLiked: res.isLiked, likesCount: res.likesCount } : cur))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleBookmark = async (video) => {
    if (!user) return toast.info('Sign in to save videos.')
    try {
      const res = await api.toggleVideoBookmark(video.id)
      setData((prev) => ({
        ...prev,
        videos: prev.videos.map((v) => (v.id === video.id ? { ...v, isBookmarked: res.isBookmarked } : v)),
      }))
      setActiveVideo((cur) => (cur && cur.id === video.id ? { ...cur, isBookmarked: res.isBookmarked } : cur))
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  if (!data?.editor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-white">Editor Profile Not Found</h1>
        <p className="text-sm text-zinc-400">No creator exists with ID “{id}”.</p>
        <Link to="/discover" className="inline-block px-5 py-2.5 rounded-xl bg-violet-600 text-sm font-semibold text-white">
          Browse All Editors
        </Link>
      </div>
    )
  }

  const { editor, videos, reviews, ratingDistribution } = data
  const isOwner = user && user.id === editor.id

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
      {/* Cover */}
      <div className="h-44 sm:h-52 rounded-b-3xl relative overflow-hidden border-x border-b border-white/[0.08]" style={{ background: editor.coverGradient }}>
        <div className="absolute inset-0 bg-cinema-grid opacity-30" />
        <div className="absolute bottom-4 right-5 hidden sm:flex items-center gap-2">
          <button
            onClick={handleCopyId}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/50 backdrop-blur-md border border-white/15 text-xs font-mono-code text-cyan-200 hover:bg-black/70"
          >
            {editor.editorId}
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Profile Header */}
      <div className="px-2 sm:px-6 -mt-14 relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-5">
          <div
            className="w-28 h-28 rounded-3xl border-4 border-[#09090B] flex items-center justify-center text-3xl font-bold text-white shadow-2xl shrink-0"
            style={{ backgroundColor: editor.avatarColor || '#8B5CF6' }}
          >
            {getInitials(editor.name)}
          </div>
          <div className="pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">{editor.name}</h1>
              {editor.verified && <BadgeCheck className="w-5 h-5 text-cyan-400" />}
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border bg-emerald-500/15 border-emerald-500/30 text-emerald-300">
                {editor.availability}
              </span>
            </div>
            <p className="text-sm text-zinc-300 mt-1">{editor.headline}</p>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-zinc-400">
              <span className="font-mono-code text-cyan-300">{editor.editorId}</span>
              {editor.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {editor.location}</span>}
              <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {editor.turnaround} turnaround</span>
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {editor.avgRating > 0 ? editor.avgRating.toFixed(1) : 'New'} ({editor.reviewCount})
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pb-1">
          {isOwner ? (
            <Link
              to="/dashboard?tab=settings"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-semibold text-white"
            >
              <Edit3 className="w-4 h-4" /> Edit Profile
            </Link>
          ) : (
            <>
              <button
                onClick={handleFollow}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                  editor.isFollowing
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-white/[0.06] border-white/15 text-white hover:bg-white/10'
                }`}
              >
                {editor.isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                {editor.isFollowing ? 'Following' : 'Follow'} ({editor.followerCount})
              </button>
              <button
                onClick={handleMessage}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white shadow-lg"
              >
                <MessageSquare className="w-4 h-4" /> Message Editor
              </button>
            </>
          )}
        </div>
      </div>

      {/* Stats Strip */}
      <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Published Videos', value: videos.length, icon: Film },
          { label: 'Total Views', value: formatCompactNumber(editor.totalViews || 0), icon: Eye },
          { label: 'Hourly Rate', value: editor.hourlyRate ? `$${editor.hourlyRate}/hr` : 'Client', icon: Sparkles },
          { label: 'Profile Views', value: formatCompactNumber(editor.profileViews || 0), icon: BadgeCheck },
        ].map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="rounded-2xl bg-[#12141B] border border-white/[0.07] p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-zinc-400">{s.label}</div>
                <div className="font-display font-bold text-xl text-white mt-0.5">{s.value}</div>
              </div>
              <Icon className="w-5 h-5 text-violet-400/80" />
            </div>
          )
        })}
      </div>

      {/* Tabs */}
      <div className="mt-8 border-b border-white/[0.08] flex gap-6">
        {[
          { id: 'videos', label: `Portfolio (${videos.length})` },
          { id: 'reviews', label: `Reviews (${reviews.length})` },
          { id: 'about', label: 'Packages & About' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === t.id ? 'border-cyan-400 text-white' : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'videos' && (
          videos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {videos.map((v) => (
                <VideoCard
                  key={v.id}
                  video={v}
                  onPlay={(vid) => {
                    setActiveVideo(vid)
                    api.incrementVideoView(vid.id).catch(() => {})
                  }}
                  onLike={handleLike}
                  onBookmark={handleBookmark}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-12 text-center text-sm text-zinc-400">
              No published portfolio videos yet.
            </div>
          )
        )}

        {tab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Summary + Write Form */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="font-display font-bold text-4xl text-white">
                      {editor.avgRating > 0 ? editor.avgRating.toFixed(1) : '—'}
                    </div>
                    <div className="flex justify-center gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${n <= Math.round(editor.avgRating) ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-1">{reviews.length} reviews</div>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((stars) => {
                      const count = ratingDistribution[stars] || 0
                      const pct = reviews.length ? (count / reviews.length) * 100 : 0
                      return (
                        <div key={stars} className="flex items-center gap-2 text-xs">
                          <span className="w-5 text-zinc-400">{stars}★</span>
                          <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="w-5 text-right text-zinc-500 font-mono-code">{count}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {!isOwner && (
                <form onSubmit={handleSubmitReview} className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 space-y-3.5">
                  <h3 className="font-display font-semibold text-base text-white">Rate & Review {editor.name}</h3>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        onMouseEnter={() => setHoverRating(n)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(n)}
                        className="p-0.5"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            n <= (hoverRating || rating) ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs text-zinc-400">{hoverRating || rating} / 5</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Headline (optional)"
                      className="px-3 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-white placeholder-zinc-500"
                    />
                    <select
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#0B0C10] border border-white/10 text-xs text-white"
                    >
                      <option>Video Editing</option>
                      <option>Reference Match</option>
                      <option>Reels & Shorts</option>
                      <option>Color Grading</option>
                      <option>Commercial</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience with turnaround time, communication, and edit quality..."
                    className="w-full px-3 py-2.5 rounded-xl bg-black/45 border border-white/10 text-xs text-white placeholder-zinc-500 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </form>
              )}
            </div>

            {/* Review List */}
            <div className="lg:col-span-7 space-y-3">
              {reviews.length > 0 ? (
                reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: r.author?.avatarColor || '#6366F1' }}
                        >
                          {getInitials(r.author?.name || '')}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">{r.author?.name}</div>
                          <div className="text-[11px] text-zinc-400">
                            {r.projectType} • {new Date(r.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-700'}`} />
                          ))}
                        </div>
                        {user?.id === r.authorId && (
                          <button onClick={() => handleDeleteReview(r.id)} className="text-zinc-500 hover:text-rose-400" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    {r.title && <div className="text-sm font-semibold text-white">{r.title}</div>}
                    <p className="text-sm text-zinc-300 leading-relaxed">{r.comment}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-10 text-center text-sm text-zinc-400">
                  No reviews yet. Be the first to rate {editor.name}!
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'about' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 space-y-3">
                <h3 className="font-display font-semibold text-base text-white">About</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{editor.bio || 'No bio added yet.'}</p>
              </div>
              <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 space-y-3">
                <h3 className="font-display font-semibold text-sm text-white">Skills & Specialties</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(editor.skills || []).map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-lg bg-violet-500/15 border border-violet-500/30 text-xs text-violet-200">{s}</span>
                  ))}
                </div>
                <h3 className="font-display font-semibold text-sm text-white pt-3">Software Stack</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(editor.software || []).map((sw) => (
                    <span key={sw} className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-xs text-cyan-200">{sw}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-display font-semibold text-lg text-white">Editing Packages</h3>
              {(editor.packages || []).length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {editor.packages.map((pkg, idx) => (
                    <div key={idx} className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display font-semibold text-base text-white">{pkg.name}</h4>
                          <span className="font-mono-code font-bold text-lg text-cyan-300">${pkg.price}</span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{pkg.details}</p>
                        <div className="mt-3 space-y-1 text-xs text-zinc-300">
                          <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Delivery: {pkg.delivery}</div>
                          <div className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> {pkg.revisions} revisions included</div>
                        </div>
                      </div>
                      {!isOwner && (
                        <button
                          onClick={handleMessage}
                          className="mt-4 w-full py-2 rounded-xl bg-white/[0.07] hover:bg-violet-600 text-xs font-semibold text-white transition-colors"
                        >
                          Request “{pkg.name}”
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-8 text-sm text-zinc-400">
                  Contact this editor directly for custom project quotes.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <VideoPlayerModal
        video={activeVideo}
        onClose={() => setActiveVideo(null)}
        onLike={handleLike}
        onBookmark={handleBookmark}
        onMessage={handleMessage}
      />
    </div>
  )
}
