import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Play,
  Sparkles,
  Film,
  Scissors,
  Palette,
  MessageSquare,
  Star,
  ShieldCheck,
  ArrowRight,
  Layers,
  Upload,
  CheckCircle2,
  Zap,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatCompactNumber } from '../lib/constants'
import { drawProceduralScene } from '../lib/videoEngine'
import EditorCard from '../components/EditorCard'
import VideoCard from '../components/VideoCard'
import VideoPlayerModal from '../components/VideoPlayerModal'

function HeroStudioPreview() {
  const canvasRef = useRef(null)
  useEffect(() => {
    let raf
    const start = performance.now()
    const presets = ['cyberpunk', 'sunset', 'ocean']
    const tick = (now) => {
      const t = (now - start) / 1000
      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')
        const idx = Math.floor(t / 4) % presets.length
        drawProceduralScene(ctx, canvas.width, canvas.height, presets[idx], t)
        ctx.save()
        ctx.fillStyle = 'rgba(255,255,255,0.94)'
        ctx.font = '700 28px "Space Grotesk", sans-serif'
        ctx.textAlign = 'center'
        ctx.shadowColor = 'rgba(0,0,0,0.6)'
        ctx.shadowBlur = 16
        const captions = ['REFERENCE STYLE MATCHED', 'BEAT-SYNCED TIMELINE', 'GRADE • EXPORT • PUBLISH']
        ctx.fillText(captions[idx], canvas.width / 2, canvas.height / 2 - 4)
        ctx.font = '500 12px "JetBrains Mono", monospace'
        ctx.fillStyle = '#67E8F9'
        ctx.fillText(`16:9 • 1080p • 24 FPS • ${String(Math.floor(t % 60)).padStart(2, '0')}s`, canvas.width / 2, canvas.height / 2 + 24)
        ctx.restore()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="relative rounded-2xl border border-white/15 bg-[#101218]/90 p-2.5 shadow-2xl shadow-violet-950/50 backdrop-blur-xl">
      {/* Window chrome */}
      <div className="flex items-center justify-between px-2 pb-2 text-[11px] text-zinc-400">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-2 font-mono-code text-zinc-400">kyoto-launch-cut.vedit</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-mono-code text-[10px]">
          LIVE COMPOSITOR
        </span>
      </div>

      {/* Preview canvas */}
      <div className="relative rounded-xl overflow-hidden border border-white/10">
        <canvas ref={canvasRef} width={640} height={360} className="w-full aspect-video block" />
      </div>

      {/* Mini timeline strip */}
      <div className="mt-2.5 space-y-1.5 px-1 pb-1">
        <div className="flex items-center gap-2">
          <span className="w-6 text-[9px] font-mono-code text-zinc-500">V1</span>
          <div className="flex-1 grid grid-cols-12 gap-1 h-5">
            <div className="col-span-4 rounded bg-gradient-to-r from-violet-600/80 to-indigo-500/80 border border-violet-300/30 text-[9px] px-1.5 flex items-center text-white truncate">
              Intro Skyline
            </div>
            <div className="col-span-4 rounded bg-gradient-to-r from-amber-600/80 to-orange-500/80 border border-amber-300/30 text-[9px] px-1.5 flex items-center text-white truncate">
              Golden Drift
            </div>
            <div className="col-span-4 rounded bg-gradient-to-r from-cyan-600/80 to-blue-500/80 border border-cyan-300/30 text-[9px] px-1.5 flex items-center text-white truncate">
              Midnight Tide
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 text-[9px] font-mono-code text-zinc-500">T1</span>
          <div className="flex-1 grid grid-cols-12 gap-1 h-4">
            <div className="col-start-2 col-span-4 rounded bg-emerald-500/25 border border-emerald-400/40 text-[9px] px-1.5 flex items-center text-emerald-200 truncate">
              Title Pop
            </div>
            <div className="col-start-7 col-span-4 rounded bg-emerald-500/25 border border-emerald-400/40 text-[9px] px-1.5 flex items-center text-emerald-200 truncate">
              Callout
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 text-[9px] font-mono-code text-zinc-500">A1</span>
          <div className="flex-1 h-4 rounded bg-cyan-500/15 border border-cyan-400/30 flex items-center px-2 overflow-hidden gap-0.5">
            {Array.from({ length: 42 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 bg-cyan-400/70 rounded-full"
                style={{ height: `${25 + Math.abs(Math.sin(i * 0.7)) * 65}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ editors: 6, videos: 10, totalViews: 130000, avgRating: 4.9, reviews: 10 })
  const [editors, setEditors] = useState([])
  const [videos, setVideos] = useState([])
  const [activeVideo, setActiveVideo] = useState(null)

  useEffect(() => {
    api.stats().then(setStats).catch(() => {})
    api.listEditors({ sort: 'top_rated' }).then((d) => setEditors(d.editors.slice(0, 3))).catch(() => {})
    api.listVideos({ sort: 'popular' }).then((d) => setVideos(d.videos.slice(0, 3))).catch(() => {})
  }, [])

  const handleMessageEditor = async (editor) => {
    if (!user) {
      toast.info('Sign in to message editors directly.')
      return navigate('/login?redirect=/messages')
    }
    try {
      const res = await api.startConversation(editor.id)
      navigate(`/messages?c=${res.conversationId}`)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handlePlay = (video) => {
    setActiveVideo(video)
    api.incrementVideoView(video.id).then((d) => {
      setVideos((prev) => prev.map((v) => (v.id === video.id ? { ...v, views: d.views } : v)))
    }).catch(() => {})
  }

  const handleLike = async (video) => {
    if (!user) return toast.info('Sign in to like published videos.')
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

  const features = [
    {
      icon: Layers,
      title: 'Multi-Track Video Studio',
      desc: 'Cut, split, trim, adjust speed (0.25x–4x), stack text overlays, transitions, audio tracks, and undo/redo right in your browser.',
      color: 'text-violet-400 bg-violet-500/15 border-violet-500/25',
    },
    {
      icon: Sparkles,
      title: 'Reference-Video AI Edit',
      desc: 'Upload any reference video to extract cut pacing, BPM rhythm, color palette, and mood — then auto-apply that style to your own footage.',
      color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/25',
    },
    {
      icon: Palette,
      title: 'Cinema Color Grading & Export',
      desc: 'Apply 8 LUT presets plus precision brightness, contrast, saturation, hue, warmth, and vignette controls. Export 480p / 720p / 1080p WebM.',
      color: 'text-amber-400 bg-amber-500/15 border-amber-500/25',
    },
    {
      icon: ShieldCheck,
      title: 'Unique Editor IDs & Portfolios',
      desc: 'Every account receives a permanent unique ID (like VD-10482), customizable portfolio page, pricing packages, and verification badge.',
      color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/25',
    },
    {
      icon: Star,
      title: 'Verified Ratings & Reviews',
      desc: 'Discover editors by specialty, rating, availability, and hourly rate. Read authentic client feedback with live star distribution.',
      color: 'text-pink-400 bg-pink-500/15 border-pink-500/25',
    },
    {
      icon: MessageSquare,
      title: 'Direct Messaging & Briefs',
      desc: 'Contact any editor in one click, attach structured project briefs (budget, aspect ratio, deadline), and collaborate directly inside VEDIT.',
      color: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/25',
    },
  ]

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 bg-cinema-grid opacity-45 pointer-events-none" />
        <div className="absolute top-0 left-1/4 w-[520px] h-[520px] bg-violet-600/20 rounded-full blur-[130px] pointer-events-none animate-pulse-glow" />
        <div className="absolute bottom-0 right-1/4 w-[420px] h-[420px] bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-xs font-medium text-violet-200">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              Next-Gen Browser Video Studio & Reference AI
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-white">
              Cut Smarter. <br />
              <span className="gradient-text">Match Any Style.</span> <br />
              Publish & Get Hired.
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
              Edit multi-track videos right in your browser, analyze any reference video to recreate its pacing and color grade on your own clips, and connect with top-rated editors worldwide.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white shadow-xl shadow-violet-600/25 transition-all"
              >
                <Play className="w-4 h-4 fill-white" /> Open Editing Studio
              </Link>
              <Link
                to="/reference-edit"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-sm font-semibold text-white transition-all"
              >
                <Sparkles className="w-4 h-4 text-cyan-300" /> Try Reference AI Edit
              </Link>
            </div>

            {/* Live Stats Row */}
            <div className="pt-6 grid grid-cols-3 sm:grid-cols-4 gap-4 border-t border-white/[0.08]">
              <div>
                <div className="font-display font-bold text-2xl text-white">{stats.editors}+</div>
                <div className="text-xs text-zinc-500">Pro Editors</div>
              </div>
              <div>
                <div className="font-display font-bold text-2xl text-white">{formatCompactNumber(stats.totalViews)}</div>
                <div className="text-xs text-zinc-500">Showcase Views</div>
              </div>
              <div>
                <div className="font-display font-bold text-2xl text-white">{stats.videos}</div>
                <div className="text-xs text-zinc-500">Published Cuts</div>
              </div>
              <div className="hidden sm:block">
                <div className="font-display font-bold text-2xl text-amber-300 flex items-center gap-1">
                  {stats.avgRating} <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                </div>
                <div className="text-xs text-zinc-500">Avg. Rating</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <HeroStudioPreview />
          </motion.div>
        </div>
      </section>

      {/* Reference-Video AI Workflow Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="rounded-3xl bg-gradient-to-br from-[#141226] via-[#0F131C] to-[#081F29] border border-white/10 p-8 sm:p-10 lg:p-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-wider text-cyan-300">
                <Sparkles className="w-3.5 h-3.5" /> Signature Workflow
              </span>
              <h2 className="mt-2 font-display font-bold text-3xl sm:text-4xl text-white">
                How Reference-Video AI Edit Works
              </h2>
            </div>
            <Link
              to="/reference-edit"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Launch Reference Studio <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: Upload,
                title: 'Upload Reference + Raw Clips',
                desc: 'Drop any inspiring reel, trailer, or pick a built-in style preset, then upload your own footage clips.',
              },
              {
                step: '02',
                icon: Scissors,
                title: 'Analyze Pacing, Cuts & Grade',
                desc: 'Our in-browser engine inspects frame energy deltas, detects cut rhythm (BPM), extracts dominant colors, and builds a LUT profile.',
              },
              {
                step: '03',
                icon: CheckCircle2,
                title: 'Generate, Fine-Tune & Export',
                desc: 'Preview side-by-side against your reference, tweak match intensity, push straight into the full timeline, and export in 1080p.',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.step} className="rounded-2xl bg-black/35 border border-white/[0.08] p-6 relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-cyan-300" />
                    </div>
                    <span className="font-mono-code text-2xl font-bold text-white/15">{item.step}</span>
                  </div>
                  <h3 className="font-display font-semibold text-lg text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
            Everything Creators & Editors Need
          </h2>
          <p className="mt-3 text-zinc-400 text-sm sm:text-base">
            From your first rough cut to client discovery, reviews, and direct booking — all connected in one fast workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.title}
                className="rounded-2xl bg-[#111319] border border-white/[0.07] hover:border-white/15 p-6 transition-all"
              >
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${f.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-semibold text-lg text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Featured Videos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Featured Published Edits</h2>
            <p className="text-sm text-zinc-400 mt-1">Showcase reels created and graded by the VEDIT community.</p>
          </div>
          <Link to="/discover?tab=videos" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1 shrink-0">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} onPlay={handlePlay} onLike={handleLike} onBookmark={handleBookmark} />
          ))}
        </div>
      </section>

      {/* Top Editors */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Top-Rated Editors</h2>
            <p className="text-sm text-zinc-400 mt-1">Search by specialty or unique Editor ID, check reviews, and message directly.</p>
          </div>
          <Link to="/discover" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1 shrink-0">
            Explore Marketplace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {editors.map((e) => (
            <EditorCard key={e.id} editor={e} onMessage={handleMessageEditor} />
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <div className="relative rounded-3xl overflow-hidden border border-violet-500/30 bg-gradient-to-r from-violet-950/80 via-[#131426] to-cyan-950/80 p-10 sm:p-14 text-center">
          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <Film className="w-10 h-10 text-cyan-300 mx-auto" />
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
              Claim Your Unique Editor ID Today
            </h2>
            <p className="text-zinc-300 text-sm sm:text-base">
              Save timeline projects to the cloud, publish your portfolio reel, get rated by real clients, and collaborate from one unified platform.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/register"
                className="px-6 py-3 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-sm transition-colors"
              >
                Create Free Account
              </Link>
              <Link
                to="/studio"
                className="px-6 py-3 rounded-xl border border-white/25 text-white hover:bg-white/10 font-semibold text-sm transition-colors"
              >
                Jump into Studio
              </Link>
            </div>
          </div>
        </div>
      </section>

      <VideoPlayerModal
        video={activeVideo}
        onClose={() => setActiveVideo(null)}
        onLike={handleLike}
        onBookmark={handleBookmark}
        onMessage={handleMessageEditor}
      />
    </div>
  )
}
