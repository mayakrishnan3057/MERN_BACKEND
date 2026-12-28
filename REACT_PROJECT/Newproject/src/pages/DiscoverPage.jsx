import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, Users, Film, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { api } from '../lib/api'
import { CATEGORIES, ASPECT_RATIOS } from '../lib/constants'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import EditorCard from '../components/EditorCard'
import VideoCard from '../components/VideoCard'
import VideoPlayerModal from '../components/VideoPlayerModal'

export default function DiscoverPage() {
  const [params, setParams] = useSearchParams()
  const initialTab = params.get('tab') === 'videos' ? 'videos' : 'editors'

  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [tab, setTab] = useState(initialTab)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [availability, setAvailability] = useState('All')
  const [minRating, setMinRating] = useState('0')
  const [maxRate, setMaxRate] = useState('')
  const [editorSort, setEditorSort] = useState('top_rated')

  const [aspectRatio, setAspectRatio] = useState('All')
  const [referenceOnly, setReferenceOnly] = useState(false)
  const [videoSort, setVideoSort] = useState('popular')

  const [editors, setEditors] = useState([])
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeVideo, setActiveVideo] = useState(null)

  const switchTab = (next) => {
    setTab(next)
    setParams(next === 'videos' ? { tab: 'videos' } : {})
  }

  const fetchEditors = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.listEditors({
        q: query,
        specialty: category,
        availability,
        minRating,
        maxRate,
        sort: editorSort,
      })
      setEditors(data.editors)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [query, category, availability, minRating, maxRate, editorSort, toast])

  const fetchVideos = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.listVideos({
        q: query,
        category,
        aspectRatio,
        referenceOnly: referenceOnly ? 'true' : '',
        sort: videoSort,
      })
      setVideos(data.videos)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, [query, category, aspectRatio, referenceOnly, videoSort, toast])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (tab === 'editors') fetchEditors()
      else fetchVideos()
    }, 180)
    return () => clearTimeout(timer)
  }, [tab, fetchEditors, fetchVideos])

  const handleMessage = async (editor) => {
    if (!user) {
      toast.info('Sign in to message editors.')
      return navigate('/login?redirect=/discover')
    }
    if (editor.id === user.id) return toast.info('This is your own profile.')
    try {
      const res = await api.startConversation(editor.id)
      navigate(`/messages?c=${res.conversationId}`)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handlePlay = (video) => {
    setActiveVideo(video)
    api.incrementVideoView(video.id)
      .then((d) => setVideos((prev) => prev.map((v) => (v.id === video.id ? { ...v, views: d.views } : v))))
      .catch(() => {})
  }

  const handleLike = async (video) => {
    if (!user) return toast.info('Sign in to like videos.')
    try {
      const res = await api.toggleVideoLike(video.id)
      setVideos((prev) => prev.map((v) => (v.id === video.id ? { ...v, isLiked: res.isLiked, likesCount: res.likesCount } : v)))
      setActiveVideo((cur) => (cur && cur.id === video.id ? { ...cur, isLiked: res.isLiked, likesCount: res.likesCount } : cur))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleBookmark = async (video) => {
    if (!user) return toast.info('Sign in to save videos.')
    try {
      const res = await api.toggleVideoBookmark(video.id)
      setVideos((prev) => prev.map((v) => (v.id === video.id ? { ...v, isBookmarked: res.isBookmarked } : v)))
      setActiveVideo((cur) => (cur && cur.id === video.id ? { ...cur, isBookmarked: res.isBookmarked } : cur))
      toast.success(res.isBookmarked ? 'Saved to bookmarks.' : 'Removed from bookmarks.')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const resetFilters = () => {
    setQuery('')
    setCategory('All')
    setAvailability('All')
    setMinRating('0')
    setMaxRate('')
    setAspectRatio('All')
    setReferenceOnly(false)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">Discover Talent & Edits</h1>
          <p className="text-sm text-zinc-400 mt-1.5">
            Search verified editors by name, skill, or unique ID (e.g. <span className="font-mono-code text-cyan-300">VD-10482</span>), or explore published showcase cuts.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#12141B] border border-white/10 shrink-0">
          <button
            onClick={() => switchTab('editors')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === 'editors' ? 'bg-gradient-to-r from-violet-600 to-cyan-600 text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" /> Editors
          </button>
          <button
            onClick={() => switchTab('videos')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === 'videos' ? 'bg-gradient-to-r from-violet-600 to-cyan-600 text-white shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Film className="w-4 h-4" /> Published Videos
          </button>
        </div>
      </div>

      {/* Search & Filter Panel */}
      <div className="rounded-2xl bg-[#12141B] border border-white/[0.08] p-4 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tab === 'editors' ? 'Search by name, Editor ID (VD-10482), specialty, software...' : 'Search by video title, tag, editor name, or ID...'}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-black/45 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tab === 'editors' ? (
              <>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-xs text-white"
                >
                  <option value="All">Any Availability</option>
                  <option value="Available">Available Now</option>
                  <option value="Busy">Busy</option>
                </select>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-xs text-white"
                >
                  <option value="0">Any Rating</option>
                  <option value="4">4.0+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4.8">4.8+ Stars</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={maxRate}
                  onChange={(e) => setMaxRate(e.target.value)}
                  placeholder="Max $/hr"
                  className="w-24 px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-xs text-white placeholder-zinc-500"
                />
                <select
                  value={editorSort}
                  onChange={(e) => setEditorSort(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-xs text-white"
                >
                  <option value="top_rated">Top Rated</option>
                  <option value="most_reviewed">Most Reviewed</option>
                  <option value="most_popular">Most Views</option>
                  <option value="rate_low">Rate: Low to High</option>
                  <option value="rate_high">Rate: High to Low</option>
                  <option value="newest">Newest</option>
                </select>
              </>
            ) : (
              <>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-xs text-white"
                >
                  <option value="All">All Ratios</option>
                  {ASPECT_RATIOS.map((r) => (
                    <option key={r.id} value={r.id}>{r.id}</option>
                  ))}
                </select>
                <button
                  onClick={() => setReferenceOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                    referenceOnly ? 'bg-violet-500/20 border-violet-500/60 text-violet-200' : 'bg-[#0B0C10] border-white/10 text-zinc-300'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" /> AI Match Only
                </button>
                <select
                  value={videoSort}
                  onChange={(e) => setVideoSort(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-[#0B0C10] border border-white/10 text-xs text-white"
                >
                  <option value="popular">Most Viewed</option>
                  <option value="liked">Most Liked</option>
                  <option value="newest">Newest</option>
                </select>
              </>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                category === c
                  ? 'bg-violet-500/20 border-violet-500/60 text-violet-200'
                  : 'bg-white/[0.03] border-white/[0.07] text-zinc-400 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
        </div>
      ) : tab === 'editors' ? (
        editors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {editors.map((ed) => (
              <EditorCard key={ed.id} editor={ed} onMessage={handleMessage} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-[#111319] p-12 text-center space-y-3">
            <div className="text-base font-semibold text-white">No editors match your filters</div>
            <p className="text-sm text-zinc-400">Try clearing your search or widening your rating/rate filters.</p>
            <button onClick={resetFilters} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white">
              Reset Filters
            </button>
          </div>
        )
      ) : videos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} onPlay={handlePlay} onLike={handleLike} onBookmark={handleBookmark} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#111319] p-12 text-center space-y-3">
          <div className="text-base font-semibold text-white">No published videos found</div>
          <p className="text-sm text-zinc-400">Try adjusting your search or category selection.</p>
          <button onClick={resetFilters} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white">
            Reset Filters
          </button>
        </div>
      )}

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
